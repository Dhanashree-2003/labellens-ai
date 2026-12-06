import type { RateLimitInfo } from "@/lib/types";

export type { RateLimitInfo } from "@/lib/types";

/**
 * Inspects a Gemini SDK or HTTP error for 429 / `RESOURCE_EXHAUSTED` quota limits
 * and extracts the suggested retry delay in whole seconds when available.
 *
 * @param error - Unknown error thrown by the Gemini client or HTTP layer.
 * @returns Structured rate-limit status and optional retry delay in seconds.
 */
export function parseRateLimitError(error: unknown): RateLimitInfo {
  const errObj =
    typeof error === "object" && error !== null
      ? (error as { status?: unknown; code?: unknown; message?: unknown })
      : null;
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof errObj?.message === "string"
        ? errObj.message
        : "";

  const statusCode =
    typeof errObj?.status === "number"
      ? errObj.status
      : typeof errObj?.code === "number"
        ? errObj.code
        : undefined;

  const looksRateLimited =
    statusCode === 429 ||
    rawMessage.includes("RESOURCE_EXHAUSTED") ||
    rawMessage.includes('"code":429') ||
    /rate[- ]limit|quota exceeded/i.test(rawMessage);

  if (!looksRateLimited) {
    return { isRateLimited: false };
  }

  let retryAfterSeconds: number | undefined;
  const retryInMatch = rawMessage.match(/retry in\s+([0-9.]+)s/i);
  if (retryInMatch) {
    const parsed = Number.parseFloat(retryInMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0) {
      retryAfterSeconds = Math.ceil(parsed);
    }
  } else {
    const retryDelayMatch = rawMessage.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
    if (retryDelayMatch) {
      const parsed = Number.parseInt(retryDelayMatch[1], 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        retryAfterSeconds = parsed;
      }
    }
  }

  return { isRateLimited: true, retryAfterSeconds };
}

/**
 * Inspects a Gemini SDK or HTTP error for transient 503 / `UNAVAILABLE`
 * ("high demand") responses.
 *
 * @param error - Unknown error thrown by the Gemini client or HTTP layer.
 * @returns `true` if the error represents a transient 503 service-unavailable condition.
 */
export function isServiceUnavailableError(error: unknown): boolean {
  const errObj =
    typeof error === "object" && error !== null
      ? (error as {
          status?: unknown;
          code?: unknown;
          message?: unknown;
          error?: { status?: unknown; code?: unknown; message?: unknown };
        })
      : null;

  const nestedObj =
    errObj?.error && typeof errObj.error === "object" ? errObj.error : null;

  const rawMessage = [
    error instanceof Error ? error.message : "",
    typeof errObj?.message === "string" ? errObj.message : "",
    typeof nestedObj?.message === "string" ? nestedObj.message : "",
  ]
    .filter(Boolean)
    .join(" ");

  const candidates = [
    errObj?.status,
    errObj?.code,
    nestedObj?.status,
    nestedObj?.code,
  ];

  if (
    candidates.some(
      (val) =>
        val === 503 ||
        (typeof val === "string" && val.trim().toUpperCase() === "UNAVAILABLE")
    )
  ) {
    return true;
  }

  return (
    rawMessage.includes("UNAVAILABLE") ||
    /"code"\s*:\s*503\b/.test(rawMessage) ||
    /\b503\b/.test(rawMessage) ||
    /high demand|service unavailable|currently overloaded/i.test(rawMessage)
  );
}
