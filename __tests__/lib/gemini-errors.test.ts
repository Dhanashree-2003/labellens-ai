import {
  isServiceUnavailableError,
  parseRateLimitError,
} from "@/lib/gemini-errors";

describe("parseRateLimitError", () => {
  it("detects HTTP 429 and RESOURCE_EXHAUSTED errors with retry delay", () => {
    const errWithRetryIn = new Error(
      "RESOURCE_EXHAUSTED: Quota exceeded. Please retry in 12.2s."
    );
    expect(parseRateLimitError(errWithRetryIn)).toEqual({
      isRateLimited: true,
      retryAfterSeconds: 13,
    });

    const errWithJsonDelay = {
      status: 429,
      message: '{"error":{"code":429,"details":[{"retryDelay":"45s"}]}}',
    };
    expect(parseRateLimitError(errWithJsonDelay)).toEqual({
      isRateLimited: true,
      retryAfterSeconds: 45,
    });
  });

  it("returns isRateLimited=false for unrelated errors", () => {
    expect(parseRateLimitError(new Error("Invalid API key"))).toEqual({
      isRateLimited: false,
    });
    expect(parseRateLimitError(null)).toEqual({ isRateLimited: false });
  });
});

describe("isServiceUnavailableError", () => {
  it("detects 503 and UNAVAILABLE responses across top-level and nested shapes", () => {
    expect(isServiceUnavailableError({ status: 503 })).toBe(true);
    expect(
      isServiceUnavailableError({ error: { code: 503, status: "UNAVAILABLE" } })
    ).toBe(true);
    expect(
      isServiceUnavailableError(new Error("Model is currently overloaded due to high demand"))
    ).toBe(true);
  });

  it("returns false for non-503 errors", () => {
    expect(isServiceUnavailableError(new Error("Bad Request"))).toBe(false);
    expect(isServiceUnavailableError({ status: 400 })).toBe(false);
  });
});
