import { NextRequest, NextResponse } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import type { ApiErrorPayload } from "@/lib/types";

/**
 * Returns the currently authenticated user profile from the session cookie.
 *
 * @param req - Incoming `GET` request.
 * @returns JSON `{ user }` (`200`) or `401` `ApiErrorPayload` when unauthenticated.
 */
export async function GET(req: NextRequest) {
  const user = getSessionUserFromRequest(req);
  if (!user) {
    const payload: ApiErrorPayload = {
      error: "Authentication required. Please log in.",
    };
    return NextResponse.json(payload, { status: 401 });
  }
  return NextResponse.json({ user }, { status: 200 });
}
