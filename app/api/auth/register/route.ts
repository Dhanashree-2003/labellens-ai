import { NextRequest, NextResponse } from "next/server";
import {
  buildAccountCookieOptions,
  createUser,
  signAccountToken,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`register:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many registration attempts. Please wait ${rate.retryAfterSeconds}s and try again.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }
    const body = (await req.json()) as {
      fullName?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const fullName =
      typeof body?.fullName === "string" ? body.fullName : "";
    const email = typeof body?.email === "string" ? body.email : "";
    const password = typeof body?.password === "string" ? body.password : "";

    const created = await createUser({ fullName, email, password });
    if (created.error || !created.user) {
      return NextResponse.json(
        { error: created.error ?? "Unable to register user." },
        { status: created.status ?? 400 }
      );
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
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json(
      { error: "Invalid registration request." },
      { status: 400 }
    );
  }
}
