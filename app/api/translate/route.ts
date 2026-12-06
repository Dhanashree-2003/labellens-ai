import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  GEMINI_MODEL_NAME,
  MAX_TRANSLATE_TEXT_LENGTH,
  TRANSLATE_RATE_LIMIT_MAX,
  TRANSLATE_RATE_LIMIT_WINDOW_MS,
} from "@/lib/constants";
import { checkRateLimit } from "@/lib/rate-limit";
import { parseRateLimitError } from "@/lib/gemini-errors";
import { normalizeLanguage, UI_TEXT } from "@/lib/i18n";
import type { ApiErrorPayload, Language } from "@/lib/types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

/**
 * Translates a front-of-pack food claim into the target UI language (`English`, `Hindi`, or `Marathi`).
 *
 * @param req - Authenticated JSON `POST` request with `{ text, targetLanguage }`.
 * @returns JSON `{ translatedText }` or typed `ApiErrorPayload` on error.
 */
export async function POST(req: NextRequest) {
  const sessionUser = getSessionUserFromRequest(req);
  if (!sessionUser) {
    const payload: ApiErrorPayload = {
      error: "Authentication required. Please log in.",
    };
    return NextResponse.json(payload, { status: 401 });
  }

  const userRate = checkRateLimit(
    `translate:${sessionUser.id}`,
    TRANSLATE_RATE_LIMIT_MAX,
    TRANSLATE_RATE_LIMIT_WINDOW_MS
  );
  if (!userRate.allowed) {
    const payload: ApiErrorPayload = {
      error: `Too many requests. Please wait ${userRate.retryAfterSeconds}s and retry.`,
      code: "RATE_LIMITED",
      retryAfterSeconds: userRate.retryAfterSeconds,
    };
    return NextResponse.json(payload, {
      status: 429,
      headers: { "Retry-After": String(userRate.retryAfterSeconds) },
    });
  }

  let body: { text?: unknown; targetLanguage?: unknown };
  try {
    const parsed = (await req.json()) as unknown;
    if (typeof parsed !== "object" || parsed === null) {
      const payload: ApiErrorPayload = {
        error: "Invalid translation request payload.",
      };
      return NextResponse.json(payload, { status: 400 });
    }
    body = parsed as { text?: unknown; targetLanguage?: unknown };
  } catch (error: unknown) {
    console.error(
      "[translate] Invalid JSON payload:",
      error instanceof Error ? error.message : "Unknown error"
    );
    const payload: ApiErrorPayload = {
      error: "Invalid translation request payload.",
    };
    return NextResponse.json(payload, { status: 400 });
  }

  let targetLanguage: Language = "English";
  try {
    const text =
      typeof body.text === "string"
        ? body.text.trim().slice(0, MAX_TRANSLATE_TEXT_LENGTH)
        : "";
    const normalizedLang = normalizeLanguage(body.targetLanguage);
    targetLanguage = normalizedLang;

    if (!text) {
      return NextResponse.json({ translatedText: "" });
    }

    const scriptDescriptor =
      normalizedLang === "Hindi"
        ? "Devanagari Hindi script"
        : normalizedLang === "Marathi"
          ? "Devanagari Marathi script"
          : "English";

    const prompt = `Translate this food label claim from whatever language it is currently written in (English, Hindi, Marathi, or Hinglish) into ${normalizedLang} (${scriptDescriptor}). Do not leave words untranslated (e.g., translate 'Atta' to 'आटा' in Hindi and 'गव्हाचे पीठ' in Marathi). Keep numbers and percentages intact (e.g., 100%, 0%). Return ONLY the translated claim text.\n\n${text}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    if (!response) {
      throw new Error(UI_TEXT[targetLanguage].errors.analysisFailed);
    }

    const translatedText =
      response.text
        ?.trim()
        .replace(/^["'“”]+|["'“”]+$/g, "")
        .trim() || text;

    return NextResponse.json({ translatedText });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Failed to translate claim";
    console.error("[translate] Claim translation error:", errorMessage);

    const rateLimit = parseRateLimitError(error);
    if (rateLimit.isRateLimited) {
      const payload: ApiErrorPayload = {
        error: UI_TEXT[targetLanguage].errors.rateLimited(
          rateLimit.retryAfterSeconds
        ),
        code: "RATE_LIMITED",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      };
      return NextResponse.json(payload, {
        status: 429,
        headers: rateLimit.retryAfterSeconds
          ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
          : undefined,
      });
    }
    const payload: ApiErrorPayload = { error: errorMessage };
    return NextResponse.json(payload, { status: 500 });
  }
}
