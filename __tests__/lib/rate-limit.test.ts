import type { NextRequest } from "next/server";
import {
  checkRateLimit,
  getClientIp,
  verifySameOrigin,
} from "@/lib/rate-limit";

function mockRequest(headers: Record<string, string>): NextRequest {
  return {
    headers: new Headers(headers),
  } as unknown as NextRequest;
}

describe("checkRateLimit", () => {
  it("allows requests within quota and blocks once exceeded", () => {
    const key = `test-key-${Date.now()}-${Math.random()}`;
    const first = checkRateLimit(key, 2, 60_000);
    const second = checkRateLimit(key, 2, 60_000);
    const third = checkRateLimit(key, 2, 60_000);

    expect(first).toEqual({ allowed: true, remaining: 1, retryAfterSeconds: 0 });
    expect(second).toEqual({ allowed: true, remaining: 0, retryAfterSeconds: 0 });
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(third.retryAfterSeconds).toBeGreaterThanOrEqual(1);
  });
});

describe("getClientIp", () => {
  it("extracts client IP from x-forwarded-for, x-real-ip, or falls back to local", () => {
    expect(getClientIp(mockRequest({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }))).toBe(
      "203.0.113.5"
    );
    expect(getClientIp(mockRequest({ "x-real-ip": "198.51.100.7" }))).toBe(
      "198.51.100.7"
    );
    expect(getClientIp(mockRequest({}))).toBe("local");
  });
});

describe("verifySameOrigin", () => {
  it("validates matching origin against host and rejects mismatched origins", () => {
    expect(verifySameOrigin(mockRequest({}))).toBe(true);
    expect(
      verifySameOrigin(
        mockRequest({
          origin: "https://labellens.example.com",
          host: "labellens.example.com",
        })
      )
    ).toBe(true);
    expect(
      verifySameOrigin(
        mockRequest({
          origin: "https://evil.example.com",
          host: "labellens.example.com",
        })
      )
    ).toBe(false);
  });
});
