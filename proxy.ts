import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSessionUserFromRequest } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/rate-limit";

const PUBLIC_API_ROUTES = new Set([
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/me",
]);

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const CSP_HEADER = [
  "default-src 'self'",
  "img-src 'self' blob: data:",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

function applySecurityHeaders(
  response: NextResponse,
  noStore = false
): NextResponse {
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(self), microphone=(), geolocation=()"
  );
  response.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  response.headers.set("Content-Security-Policy", CSP_HEADER);
  if (noStore) {
    response.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
  }
  return response;
}

function isStaticAssetPath(pathname: string): boolean {
  if (
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return true;
  }
  return /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?|ttf)$/i.test(
    pathname
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isStaticAssetPath(pathname)) {
    return NextResponse.next();
  }

  if (MUTATING_METHODS.has(request.method) && !verifySameOrigin(request)) {
    return applySecurityHeaders(
      NextResponse.json(
        { error: "Invalid request origin." },
        { status: 403 }
      )
    );
  }

  if (PUBLIC_API_ROUTES.has(pathname)) {
    return applySecurityHeaders(NextResponse.next());
  }

  const sessionUser = getSessionUserFromRequest(request);

  if (pathname === "/login") {
    if (sessionUser) {
      return applySecurityHeaders(
        NextResponse.redirect(new URL("/", request.url)),
        true
      );
    }
    return applySecurityHeaders(NextResponse.next(), true);
  }

  if (pathname.startsWith("/api/")) {
    if (!sessionUser) {
      return applySecurityHeaders(
        NextResponse.json(
          { error: "Authentication required. Please log in." },
          { status: 401 }
        ),
        true
      );
    }
    return applySecurityHeaders(NextResponse.next());
  }

  if (!sessionUser) {
    return applySecurityHeaders(
      NextResponse.redirect(new URL("/login", request.url)),
      true
    );
  }

  return applySecurityHeaders(NextResponse.next(), true);
}

export const config = {
  matcher: ["/", "/login", "/api/analyze/:path*", "/api/translate/:path*"],
};
