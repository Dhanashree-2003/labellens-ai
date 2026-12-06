import { NextRequest, NextResponse } from "next/server";
import {
  ACCOUNT_COOKIE_NAME,
  buildAccountCookieOptions,
  buildSessionCookieOptions,
  findUserByEmail,
  normalizeEmail,
  signAccountToken,
  signSessionToken,
  verifyAccountToken,
  verifyPassword,
} from "@/lib/auth";
import {
  LOGIN_RATE_LIMIT_MAX,
  LOGIN_RATE_LIMIT_WINDOW_MS,
} from "@/lib/constants";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { ApiErrorPayload, SessionUser } from "@/lib/types";

/**
 * Authenticates a user by email and password, issuing signed HTTP-only session
 * and fallback account cookies on success.
 *
 * @param req - JSON `POST` request containing `{ email, password }`.
 * @returns JSON `{ user }` with session cookies (`200`) or typed `ApiErrorPayload`.
 */
export async function POST(req: NextRequest) {
  try {
    const parsed = (await req.json()) as unknown;
    if (typeof parsed !== "object" || parsed === null) {
      const payload: ApiErrorPayload = { error: "Invalid login request." };
      return NextResponse.json(payload, { status: 400 });
    }
    const body = parsed as { email?: unknown; password?: unknown };

    const email = typeof body.email === "string" ? body.email.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";

    const ip = getClientIp(req);
    const rate = checkRateLimit(
      `login:${ip}:${normalizeEmail(email)}`,
      LOGIN_RATE_LIMIT_MAX,
      LOGIN_RATE_LIMIT_WINDOW_MS
    );
    if (!rate.allowed) {
      const payload: ApiErrorPayload = {
        error: `Too many login attempts. Please wait ${rate.retryAfterSeconds}s and try again.`,
        code: "RATE_LIMITED",
        retryAfterSeconds: rate.retryAfterSeconds,
      };
      return NextResponse.json(payload, {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      });
    }

    if (!email || !password) {
      const payload: ApiErrorPayload = {
        error: "Email and password are required.",
      };
      return NextResponse.json(payload, { status: 400 });
    }

    let storedUser = await findUserByEmail(email);
    if (!storedUser) {
      const accountCookieUser = verifyAccountToken(
        req.cookies.get(ACCOUNT_COOKIE_NAME)?.value
      );
      if (accountCookieUser && accountCookieUser.email === normalizeEmail(email)) {
        storedUser = accountCookieUser;
      }
    }
    if (!storedUser || !verifyPassword(password, storedUser.passwordHash)) {
      const payload: ApiErrorPayload = { error: "Invalid email or password" };
      return NextResponse.json(payload, { status: 401 });
    }

    const sessionUser: SessionUser = {
      id: storedUser.id,
      fullName: storedUser.fullName,
      email: storedUser.email,
    };
    const token = signSessionToken(sessionUser);

    const response = NextResponse.json({ user: sessionUser }, { status: 200 });
    response.cookies.set({
      ...buildSessionCookieOptions(req),
      value: token,
    });
    response.cookies.set({
      ...buildAccountCookieOptions(),
      value: signAccountToken(storedUser),
    });
    return response;
  } catch (error: unknown) {
    console.error(
      "[auth/login] Login error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    const payload: ApiErrorPayload = { error: "Invalid login request." };
    return NextResponse.json(payload, { status: 400 });
  }
}
