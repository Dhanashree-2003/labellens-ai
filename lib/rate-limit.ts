import type { NextRequest } from "next/server";
import { RATE_LIMIT_MAX_BUCKETS } from "@/lib/constants";
import type { RateLimitResult } from "@/lib/types";

export type { RateLimitResult } from "@/lib/types";

interface RateLimitBucket {
  timestamps: number[];
}

const buckets = new Map<string, RateLimitBucket>();

/**
 * Sliding-window in-memory rate limiter for auth and API endpoints.
 *
 * @param key - Unique bucket identifier (e.g., `analyze:<userId>` or `login:<ip>:<email>`).
 * @param maxRequests - Maximum allowed requests within `windowMs`.
 * @param windowMs - Sliding window duration in milliseconds.
 * @returns Whether the request is allowed, remaining quota, and retry delay in seconds.
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (buckets.size > RATE_LIMIT_MAX_BUCKETS) {
    for (const [k, b] of buckets.entries()) {
      const fresh = b.timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) {
        buckets.delete(k);
      } else {
        b.timestamps = fresh;
      }
    }
  }

  const bucket = buckets.get(key) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => t > windowStart);

  if (bucket.timestamps.length >= maxRequests) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    buckets.set(key, bucket);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  bucket.timestamps.push(now);
  buckets.set(key, bucket);

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - bucket.timestamps.length),
    retryAfterSeconds: 0,
  };
}

/**
 * Extracts the client IP address from forwarded request headers.
 *
 * @param req - Incoming Next.js request.
 * @returns Best-effort client IP string or `"local"` when unavailable.
 */
export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

/**
 * Validates same-origin requests on state-changing HTTP methods when an `Origin` header is supplied.
 *
 * @param req - Incoming Next.js request.
 * @returns `true` if `Origin` is absent or matches the request host; otherwise `false`.
 */
export function verifySameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) {
    return true;
  }
  const expectedHost =
    req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!expectedHost) {
    return false;
  }
  try {
    const originHost = new URL(origin).host;
    return originHost.toLowerCase() === expectedHost.toLowerCase();
  } catch {
    return false;
  }
}
