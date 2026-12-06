import { NextRequest, NextResponse } from "next/server";
import {
  buildAccountCookieOptions,
  createUser,
  signAccountToken,
} from "@/lib/auth";
import {
  REGISTER_RATE_LIMIT_MAX,
  REGISTER_RATE_LIMIT_WINDOW_MS,
} from "@/lib/constants";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { ApiErrorPayload } from "@/lib/types";

/**
 * Registers a new local account after rate-limit, name, email, and password validation.
 *
 * @param req - JSON `POST` request containing `{ fullName, email, password }`.
 * @returns JSON `{ user, message }` (`201`) or typed `ApiErrorPayload`.
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(
      `register:${ip}`,
      REGISTER_RATE_LIMIT_MAX,
      REGISTER_RATE_LIMIT_WINDOW_MS
    );
    if (!rate.allowed) {
      const payload: ApiErrorPayload = {
        error: `Too many registration attempts. Please wait ${rate.retryAfterSeconds}s and try again.`,
        code: "RATE_LIMITED",
        retryAfterSeconds: rate.retryAfterSeconds,
      };
      return NextResponse.json(payload, {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      });
    }

    const parsed = (await req.json()) as unknown;
    if (typeof parsed !== "object" || parsed === null) {
      const payload: ApiErrorPayload = { error: "Invalid registration request." };
      return NextResponse.json(payload, { status: 400 });
    }
    const body = parsed as {
      fullName?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const fullName = typeof body.fullName === "string" ? body.fullName : "";
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    const created = await createUser({ fullName, email, password });
    if (created.error || !created.user) {
      const payload: ApiErrorPayload = {
        error: created.error ?? "Unable to register user.",
      };
      return NextResponse.json(payload, { status: created.status ?? 400 });
    }

    const response = NextResponse.json(
      {
        user: created.user,
        message: "Account created successfully. Please sign in.",
      },
      { status: 201 }
    );
    if (created.storedUser) {
      response.cookies.set({
        ...buildAccountCookieOptions(),
        value: signAccountToken(created.storedUser),
      });
    }
    return response;
  } catch (error: unknown) {
    console.error(
      "[auth/register] Register error:",
      error instanceof Error ? error.message : "Unknown error"
    );
    const payload: ApiErrorPayload = { error: "Invalid registration request." };
    return NextResponse.json(payload, { status: 400 });
  }
}
