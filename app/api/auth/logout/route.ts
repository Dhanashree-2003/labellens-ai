import { NextRequest, NextResponse } from "next/server";
import { buildSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";

/**
 * Signs out the current user by expiring the HTTP-only session cookie
 * and disabling browser caching on the response.
 *
 * @param req - Incoming `POST` logout request.
 * @returns JSON `{ ok: true }` (`200`).
 */
export async function POST(req: NextRequest) {
  const response = NextResponse.json(
    { ok: true },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, private",
      },
    }
  );
  response.cookies.set({
    ...buildSessionCookieOptions(req),
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    expires: new Date(0),
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}
