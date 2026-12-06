import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { getSessionUserFromRequest } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { parseRateLimitError } from "@/lib/gemini-errors";
import { normalizeLanguage, UI_TEXT, type Language } from "@/lib/i18n";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  const sessionUser = getSessionUserFromRequest(req);
  if (!sessionUser) {
    return NextResponse.json(
      { error: "Authentication required. Please log in." },
      { status: 401 }
    );
  }

  const userRate = checkRateLimit(`translate:${sessionUser.id}`, 30, 60 * 1000);
  if (!userRate.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${userRate.retryAfterSeconds}s and retry.`,
        code: "RATE_LIMITED",
        retryAfterSeconds: userRate.retryAfterSeconds,
      },
      {
        status: 429,
        headers: { "Retry-After": String(userRate.retryAfterSeconds) },
      }
    );
  }

  let targetLanguage: Language = "English";
  try {
    const body = (await req.json()) as {
      text?: unknown;
      targetLanguage?: unknown;
    };
    const text =
      typeof body?.text === "string" ? body.text.trim().slice(0, 500) : "";
    const normalizedLang = normalizeLanguage(body?.targetLanguage);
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
      model: "gemini-3.5-flash-lite",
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
    console.error("Claim translation error:", error);
    const rateLimit = parseRateLimitError(error);
    if (rateLimit.isRateLimited) {
      return NextResponse.json(
        {
          error: UI_TEXT[targetLanguage].errors.rateLimited(
            rateLimit.retryAfterSeconds
          ),
          code: "RATE_LIMITED",
          retryAfterSeconds: rateLimit.retryAfterSeconds,
        },
        {
          status: 429,
          headers: rateLimit.retryAfterSeconds
            ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
            : undefined,
        }
      );
    }
    const message =
      error instanceof Error ? error.message : "Failed to translate claim";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
