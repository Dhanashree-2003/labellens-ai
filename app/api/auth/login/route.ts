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
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: unknown;
      password?: unknown;
    };

    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    const ip = getClientIp(req);
    const rate = checkRateLimit(
      `login:${ip}:${normalizeEmail(email)}`,
      10,
      15 * 60 * 1000
    );
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rate.retryAfterSeconds}s and try again.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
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
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const sessionUser = {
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
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Invalid login request." },
      { status: 400 }
    );
  }
}
