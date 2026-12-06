import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { getSessionUserFromRequest } from "@/lib/auth";
import {
  ANALYZE_RATE_LIMIT_MAX,
  ANALYZE_RATE_LIMIT_WINDOW_MS,
  ANALYZE_RETRY_DELAYS_MS,
  GEMINI_MODEL_NAME,
  HEALTH_PROFILES,
} from "@/lib/constants";
import { checkRateLimit } from "@/lib/rate-limit";
import { validateUploadedImage } from "@/lib/upload-security";
import {
  isServiceUnavailableError,
  parseRateLimitError,
} from "@/lib/gemini-errors";
import { evaluateClinicalRules } from "@/lib/fssaiClinicalEngine";
import { localizeProlongedUseOutput } from "@/lib/prolongedUseI18n";
import { normalizeLanguage, UI_TEXT } from "@/lib/i18n";
import type {
  ApiErrorPayload,
  GeminiRawAnalysisPayload,
  HealthProfile,
  Language,
  RawNutritionPer100g,
} from "@/lib/types";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { apiVersion: "v1beta" },
});

type ContentPart =
  | { inlineData: { data: string; mimeType: string } }
  | { text: string };

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const API_ERROR_MESSAGES: Record<
  Language,
  { missingImage: string; failedAnalysis: string }
> = {
  English: {
    missingImage: "Back label image is required",
    failedAnalysis: "Failed to analyze label",
  },
  Hindi: {
    missingImage: "पैकेट के पीछे के लेबल की इमेज आवश्यक है",
    failedAnalysis: "लेबल का विश्लेषण करने में विफल",
  },
  Marathi: {
    missingImage: "पॅकेटच्या मागील लेबलची इमेज आवश्यक आहे",
    failedAnalysis: "लेबलचे विश्लेषण करण्यात अयशस्वी",
  },
};

const PROMPT_LANGUAGE_DIRECTIVE: Record<
  Language,
  { label: string; scriptRule: string }
> = {
  English: {
    label: "English",
    scriptRule:
      "Write 100% of human-readable JSON values in clear, natural English.",
  },
  Hindi: {
    label: "Hindi (Devanagari script / हिंदी)",
    scriptRule:
      "Write 100% of human-readable JSON values completely in Devanagari Hindi (हिंदी) with ZERO leftover English sentences or phrases. Translate ingredient names, allergen names, additive plain names, additive risk descriptions, verdict, claim audit explanation, hidden sugar notes, and all 3 healthier swap titles and descriptions fully into natural Hindi.",
  },
  Marathi: {
    label: "Marathi (Devanagari script / मराठी)",
    scriptRule:
      "Write 100% of human-readable JSON values completely in Devanagari Marathi (मराठी) with ZERO leftover English sentences or phrases. Translate ingredient names, allergen names, additive plain names, additive risk descriptions, verdict, claim audit explanation, hidden sugar notes, and all 3 healthier swap titles and descriptions fully into natural Marathi.",
  },
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    productName: { type: Type.STRING },
    cleanlinessScore: {
      type: Type.INTEGER,
      nullable: true,
      description:
        "0 to 100 when back label is present; null if nutrition facts and ingredients are missing",
    },
    verdict: { type: Type.STRING },
    claimAudit: {
      type: Type.OBJECT,
      properties: {
        status: {
          type: Type.STRING,
          description:
            'Strictly one of: "Verified", "Unverified", "Misleading", "Deceptive", or "None"',
        },
        translatedClaim: {
          type: Type.STRING,
          description:
            "Exact front-of-pack claim translated into the requested target language, or empty string if none",
        },
        explanation: { type: Type.STRING },
      },
      required: ["status", "translatedClaim", "explanation"],
    },
    hiddenSugarCount: { type: Type.INTEGER },
    decodedInsCodes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          code: {
            type: Type.STRING,
            description: 'Official English INS code format such as "INS 339"',
          },
          plainName: { type: Type.STRING },
          risk: { type: Type.STRING },
        },
        required: ["code", "plainName", "risk"],
      },
    },
    nutritionHighlights: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.STRING },
        sugar: { type: Type.STRING },
        sodium: { type: Type.STRING },
        fat: { type: Type.STRING },
      },
      required: ["calories", "sugar", "sodium", "fat"],
    },
    rawNutritionPer100g: {
      type: Type.OBJECT,
      description:
        "Numeric per-100g (or per-100ml) values extracted strictly from the Nutrition Information table; use null for every field not physically visible.",
      properties: {
        calories: { type: Type.NUMBER, nullable: true },
        total_sugar_g: { type: Type.NUMBER, nullable: true },
        added_sugar_g: { type: Type.NUMBER, nullable: true },
        saturated_fat_g: { type: Type.NUMBER, nullable: true },
        sodium_mg: { type: Type.NUMBER, nullable: true },
        trans_fat_g: { type: Type.NUMBER, nullable: true },
        protein_g: { type: Type.NUMBER, nullable: true },
        fiber_g: { type: Type.NUMBER, nullable: true },
      },
      required: [
        "calories",
        "total_sugar_g",
        "added_sugar_g",
        "saturated_fat_g",
        "sodium_mg",
        "trans_fat_g",
        "protein_g",
        "fiber_g",
      ],
    },
    rawIngredients: {
      type: Type.ARRAY,
      description:
        "Verbatim ingredient list items physically visible in original pack order; return [] if no ingredients list is visible.",
      items: { type: Type.STRING },
    },
    frontClaims: {
      type: Type.ARRAY,
      description:
        "Marketing or health claims physically printed on the front pack (e.g., '100% Atta', 'High Protein'); return [] if none are printed.",
      items: { type: Type.STRING },
    },
    hasFrontClaims: {
      type: Type.BOOLEAN,
      description:
        "true only if marketing or health claims are physically visible on the pack; false for plain brand/product photos with no claims.",
    },
    allergens: { type: Type.ARRAY, items: { type: Type.STRING } },
    ingredients: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          rating: {
            type: Type.STRING,
            description: 'Strictly one of: "Safe", "Caution", or "Avoid"',
          },
          reason: { type: Type.STRING },
        },
        required: ["name", "rating", "reason"],
      },
    },
    healthierSwaps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          whyBetter: { type: Type.STRING },
        },
        required: ["name", "whyBetter"],
      },
    },
  },
  required: [
    "productName",
    "cleanlinessScore",
    "verdict",
    "claimAudit",
    "hiddenSugarCount",
    "decodedInsCodes",
    "nutritionHighlights",
    "rawNutritionPer100g",
    "rawIngredients",
    "frontClaims",
    "hasFrontClaims",
    "allergens",
    "ingredients",
    "healthierSwaps",
  ],
};

function extractFirstJsonObject(rawText: string): string {
  const cleaned = rawText
    .trim()
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  if (start === -1) {
    return "{}";
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return cleaned.slice(start, i + 1);
      }
    }
  }

  const lastBrace = cleaned.lastIndexOf("}");
  if (lastBrace > start) {
    return cleaned.slice(start, lastBrace + 1);
  }
  return "{}";
}

function parseHealthProfiles(persona: string): HealthProfile[] {
  const matched = persona
    .split(",")
    .map((part) => part.trim())
    .filter((part): part is HealthProfile =>
      (HEALTH_PROFILES as readonly string[]).includes(part)
    );
  return matched.length > 0 ? matched : ["General"];
}

function toNullableNumber(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed || /not listed|n\/a|na/i.test(trimmed)) return null;
    const parsed = Number.parseFloat(trimmed.replace(/,/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

async function generateAnalysisWithRetry(parts: ContentPart[]) {
  const requestConfig = {
    responseMimeType: "application/json",
    responseSchema,
  };

  for (let attempt = 0; attempt <= ANALYZE_RETRY_DELAYS_MS.length; attempt++) {
    try {
      return await ai.models.generateContent({
        model: GEMINI_MODEL_NAME,
        contents: [
          {
            role: "user",
            parts,
          },
        ],
        config: requestConfig,
      });
    } catch (error: unknown) {
      if (
        !isServiceUnavailableError(error) ||
        attempt >= ANALYZE_RETRY_DELAYS_MS.length
      ) {
        throw error;
      }

      const delayMs = ANALYZE_RETRY_DELAYS_MS[attempt];
      await sleep(delayMs);
    }
  }

  throw new Error("Failed to analyze label");
}

/**
 * Analyzes uploaded back-of-pack (and optional front-of-pack) food label photos
 * using Gemini multimodal OCR combined with the deterministic FSSAI/ICMR-NIN clinical engine.
 *
 * @param req - Authenticated multipart `POST` request containing `image`, optional `frontImage`, `persona`, and `language`.
 * @returns JSON audit report with deterministic score, warnings, additives, and localized organ-impact projections, or typed `ApiErrorPayload`.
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
    `analyze:${sessionUser.id}`,
    ANALYZE_RATE_LIMIT_MAX,
    ANALYZE_RATE_LIMIT_WINDOW_MS
  );
  if (!userRate.allowed) {
    const payload: ApiErrorPayload = {
      error: `Too many scan requests. Please wait ${userRate.retryAfterSeconds}s and retry.`,
      code: "RATE_LIMITED",
      retryAfterSeconds: userRate.retryAfterSeconds,
    };
    return NextResponse.json(payload, {
      status: 429,
      headers: { "Retry-After": String(userRate.retryAfterSeconds) },
    });
  }

  let language: Language = "English";
  let formData: FormData;
  try {
    formData = await req.formData();
  } catch (error: unknown) {
    console.error(
      "[analyze] Invalid multipart payload:",
      error instanceof Error ? error.message : "Unknown error"
    );
    const payload: ApiErrorPayload = {
      error: "Invalid multipart form data payload.",
    };
    return NextResponse.json(payload, { status: 400 });
  }

  try {
    const rawImageField = formData.get("image");
    const rawFrontField = formData.get("frontImage");
    const file = rawImageField instanceof File ? rawImageField : null;
    const frontFile = rawFrontField instanceof File ? rawFrontField : null;
    const rawPersona = formData.get("persona");
    const persona =
      typeof rawPersona === "string" && rawPersona.trim()
        ? rawPersona
        : "General";
    const rawLanguageField = formData.get("language");
    const rawLanguage =
      typeof rawLanguageField === "string" ? rawLanguageField : "English";
    language = normalizeLanguage(rawLanguage);

    const langDirective = PROMPT_LANGUAGE_DIRECTIVE[language];
    const apiErrors = API_ERROR_MESSAGES[language];

    if (!file) {
      const payload: ApiErrorPayload = { error: apiErrors.missingImage };
      return NextResponse.json(payload, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const backValidationError = validateUploadedImage(file, bytes);
    if (backValidationError) {
      return NextResponse.json(
        { error: backValidationError },
        { status: 400 }
      );
    }
    const base64Image = Buffer.from(bytes).toString("base64");

    let frontBase64Image: string | null = null;
    if (frontFile && frontFile.size > 0) {
      const frontBytes = await frontFile.arrayBuffer();
      const frontValidationError = validateUploadedImage(frontFile, frontBytes);
      if (frontValidationError) {
        return NextResponse.json(
          { error: frontValidationError },
          { status: 400 }
        );
      }
      frontBase64Image = Buffer.from(frontBytes).toString("base64");
    }

    const hasFrontPhoto = Boolean(frontBase64Image);
    const claimInstruction = hasFrontPhoto
      ? `A second image showing the FRONT of the package is provided. Inspect the front package ONLY for physically printed marketing/health claims (do NOT invent claims). If claims are printed, list them in frontClaims, set hasFrontClaims to true, translate the main claim(s) into ${language} (Devanagari Hindi for Hindi, Devanagari Marathi for Marathi, or natural English for English) in claimAudit.translatedClaim, and audit them against the back label (or set claimAudit.status to "Unverified" if no back ingredients/nutrition table is visible). If NO marketing/health claims are printed on the front pack, return [] for frontClaims, false for hasFrontClaims, claimAudit.status = "None", and claimAudit.translatedClaim = "".`
      : `Inspect the uploaded image(s) for any physically printed front-of-pack marketing/health claims (only if visible). If no front-of-pack marketing/health claims are printed in the image, return [] for frontClaims, false for hasFrontClaims, set claimAudit.status to "None", claimAudit.translatedClaim to "", and claimAudit.explanation to a short sentence meaning "No front-of-pack claim provided." written completely in ${langDirective.label}. If front claims ARE visible in the image (e.g., a front-only photo uploaded directly), extract them into frontClaims, set hasFrontClaims to true, put the translated claim in claimAudit.translatedClaim, and if no back-label ingredients/nutrition table is visible, set claimAudit.status to "Unverified".`;

    const prompt = `
      You are an expert clinical nutritionist and food label auditor.

      STRICT LANGUAGE & TRANSLATION RULES (TARGET LANGUAGE: ${langDirective.label}):
      - ${langDirective.scriptRule}
      - Every single human-readable field MUST be written completely in ${langDirective.label}:
        * productName
        * verdict
        * claimAudit.translatedClaim and claimAudit.explanation
        * decodedInsCodes[].plainName and decodedInsCodes[].risk
        * allergens[] (every allergen name)
        * ingredients[].name and ingredients[].reason
        * healthierSwaps[].name and healthierSwaps[].whyBetter
      - CRITICAL MACHINE-PARSED ENGLISH INVARIANTS (NEVER TRANSLATE THESE):
        * Keep all JSON property keys strictly in English.
        * Keep decodedInsCodes[].code strictly in official English "INS XXX" format (e.g., "INS 339", "INS 635", "INS 500(ii)", "INS 322"). Convert any European "E" number to official "INS XXX" format.
        * Keep claimAudit.status strictly one of the English enum tokens: "Verified", "Unverified", "Misleading", "Deceptive", or "None".
        * Keep ingredients[].rating strictly one of the English enum tokens: "Avoid", "Caution", or "Safe".
        * If any risk-level token is used standalone ("Low", "Moderate", "High"), keep enum tokens consistent while keeping descriptive sentences in ${langDirective.label}.
        * STRICT ZERO-HALLUCINATION EXTRACTION RULES (NEVER INFER FROM BRAND MEMORY):
          - Extract ONLY text, claims, ingredients, and nutrition numbers that are physically visible and readable in the uploaded image(s).
          - For nutritionHighlights (calories, sugar, sodium, fat): ONLY extract exact numbers visible in a Nutrition Facts table in the image. If no Nutrition Facts table is visible in the photo, return the exact English sentinel string "Not Listed" for all 4 fields—NEVER estimate or guess numbers.
          - For rawNutritionPer100g: Extract exact numeric per-100g (or per-100ml) values strictly from a physically visible Nutrition Information table (calories, total_sugar_g, added_sugar_g, saturated_fat_g, sodium_mg, trans_fat_g, protein_g, fiber_g). If the table only prints per-serving values with a serving size in g/ml, normalize accurately to per 100g/100ml; if only Salt (g) is printed, convert salt_g * 400 to sodium_mg. If no nutrition table is visible, return null for ALL 8 fields—NEVER guess or infer from brand/product memory.
          - For rawIngredients: Extract EVERY ingredient item verbatim in its EXACT original order ONLY if an ingredients list is physically visible in the image (kept in English/original label wording regardless of ${langDirective.label}, preserving all INS/E numbers and parenthetical numbers such as "(211)", "(471, 476)", or "(500(ii), 503(ii))"). If NO ingredients list is visible in the image(s) (e.g., front-of-pack photo only), return [] for rawIngredients, [] for ingredients, [] for decodedInsCodes, and [] for allergens—NEVER infer ingredients from brand/product memory.
          - For frontClaims & hasFrontClaims: Return [] for frontClaims and false for hasFrontClaims if no marketing/health claims are physically printed on the pack (e.g., plain brand/product photo only).

      ANALYSIS TASK:
      Analyze the uploaded back-of-pack food/drink label image for a user with the health profile: "${persona}".
      ${claimInstruction}
      Identify all hidden sugar aliases (maltodextrin, dextrose, invert syrup, etc.), refined palm oils, and find and decode ALL INS numbers and E-numbers present anywhere on the label (including parenthetical numbers like 322, 471, 500(ii), or E-numbers) into plain, easy-to-understand ${langDirective.label} without omitting any.
      Provide 3 healthier everyday alternatives tailored to Indian households, written completely in ${langDirective.label}.
      Follow Indian FSSAI (Food Safety and Standards Authority of India) labeling conventions strictly:
      - Always convert European "E" numbers to Indian "INS" codes (e.g., "INS 339", "INS 635", "INS 500(ii)", "INS 322") in decodedInsCodes[].code.
      - Recognize Indian ingredient terms and aliases: "Maida" (refined wheat flour), "Atta" (whole wheat flour), "Vanaspati" (hydrogenated vegetable fat / trans fat risk), "Palmolein / Edible Vegetable Oil (Palm)", "Jaggery / Gur / Khand / Liquid Glucose / Invert Syrup" (hidden sugars), and "Soya" instead of "Soy".
      - Evaluate nutrition per 100g/100ml or per serving as printed on Indian FSSAI Nutrition Information panels, and cross-check front-of-pack health claims against FSSAI Advertising & Claims Regulations (e.g., flagging "0% Trans Fat", "High Fibre", "100% Atta", or "Immunity" claims if palm oil, maida, or added sugars contradict them).
      - Tailor the 3 Healthier Everyday Swaps to practical Indian household alternatives (e.g., roasted makhana, homemade besan chilla, whole-wheat roti/khakhra, sprouted moong, plain curd with fruit, or clean-label Indian brands).
      Write a concise clinical verdict completely in ${langDirective.label} explaining the key nutritional strengths and risks for "${persona}" without stating a numeric score (the official deterministic 0–100 score is calculated separately).
    `;

    const parts: ContentPart[] = [
      {
        inlineData: {
          mimeType: file.type || "image/jpeg",
          data: base64Image,
        },
      },
    ];

    if (frontBase64Image && frontFile) {
      parts.push({
        inlineData: {
          mimeType: frontFile.type || "image/jpeg",
          data: frontBase64Image,
        },
      });
    }

    parts.push({ text: prompt });

    const response = await generateAnalysisWithRetry(parts);

    if (!response) {
      throw new Error(apiErrors.failedAnalysis);
    }

    const cleanedJsonText = extractFirstJsonObject(response.text || "{}");
    const parsed = JSON.parse(cleanedJsonText) as GeminiRawAnalysisPayload;

    const rawNutritionObj = parsed.rawNutritionPer100g ?? {};
    const nutritionPer100g: RawNutritionPer100g = {
      calories: toNullableNumber(rawNutritionObj.calories),
      total_sugar_g: toNullableNumber(rawNutritionObj.total_sugar_g),
      added_sugar_g: toNullableNumber(rawNutritionObj.added_sugar_g),
      saturated_fat_g: toNullableNumber(rawNutritionObj.saturated_fat_g),
      sodium_mg: toNullableNumber(rawNutritionObj.sodium_mg),
      trans_fat_g: toNullableNumber(rawNutritionObj.trans_fat_g),
      protein_g: toNullableNumber(rawNutritionObj.protein_g),
      fiber_g: toNullableNumber(rawNutritionObj.fiber_g),
    };

    const rawIngredientsList = Array.isArray(parsed.rawIngredients)
      ? parsed.rawIngredients.filter(
          (item): item is string =>
            typeof item === "string" && item.trim().length > 0
        )
      : [];

    const fallbackIngredients = Array.isArray(parsed.ingredients)
      ? parsed.ingredients
          .map((item) => (typeof item?.name === "string" ? item.name.trim() : ""))
          .filter(Boolean)
      : [];

    const effectiveRawIngredients = Array.isArray(parsed.rawIngredients)
      ? rawIngredientsList
      : fallbackIngredients;

    const frontClaimsList = Array.isArray(parsed.frontClaims)
      ? parsed.frontClaims
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
    const hasFrontClaims =
      parsed.hasFrontClaims === true || frontClaimsList.length > 0;

    const decodedInsHintCodes = Array.isArray(parsed.decodedInsCodes)
      ? parsed.decodedInsCodes
          .map((item) => (typeof item?.code === "string" ? item.code.trim() : ""))
          .filter(Boolean)
      : [];

    const activeProfiles = parseHealthProfiles(persona);
    const clinical = evaluateClinicalRules({
      nutritionPer100g,
      rawIngredients: effectiveRawIngredients,
      decodedInsHintCodes,
      activeProfiles,
      frontClaims: frontClaimsList,
      hasFrontClaims,
    });

    const localizedProlongedUse = localizeProlongedUseOutput(
      {
        prolongedUseImpacts: clinical.prolongedUseImpacts,
        recommendedConsumptionFrequency:
          clinical.recommendedConsumptionFrequency,
        icmrNinDisclaimer: clinical.icmrNinDisclaimer,
        frontOnlyMessage: clinical.frontOnlyMessage,
      },
      language
    );

    const safePayload = clinical.isFrontOnlyEstimate
      ? {
          ...parsed,
          ingredients: [],
          decodedInsCodes: [],
          allergens: [],
          nutritionHighlights: {
            calories: "Not Listed",
            sugar: "Not Listed",
            sodium: "Not Listed",
            fat: "Not Listed",
          },
          verdict:
            localizedProlongedUse.frontOnlyMessage ||
            String(parsed.verdict ?? ""),
        }
      : parsed;

    return NextResponse.json({
      ...safePayload,
      cleanlinessScore: clinical.cleanlinessScore,
      verdictLabel: clinical.verdictLabel,
      isFrontOnlyEstimate: clinical.isFrontOnlyEstimate,
      hasNoClaimsOrBackLabel: clinical.hasNoClaimsOrBackLabel,
      hasFrontClaims: clinical.hasFrontClaims,
      frontClaims: clinical.frontClaims,
      frontOnlyMessage: localizedProlongedUse.frontOnlyMessage,
      hiddenSugarCount: clinical.hiddenSugarsFound.length,
      hfssHexagonWarnings: clinical.hfssHexagonWarnings,
      matchedInsAdditives: clinical.matchedInsAdditives,
      directSugarsFound: clinical.directSugarsFound,
      hiddenSugarsFound: clinical.hiddenSugarsFound,
      top3Alerts: clinical.top3Alerts,
      classifiedIngredients: clinical.classifiedIngredients,
      ruleAuditTrail: clinical.ruleAuditTrail,
      prolongedUseImpacts: localizedProlongedUse.prolongedUseImpacts,
      recommendedConsumptionFrequency:
        localizedProlongedUse.recommendedConsumptionFrequency,
      icmrNinDisclaimer: localizedProlongedUse.icmrNinDisclaimer,
      indexedAdditiveCount: clinical.indexedAdditiveCount,
    });
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    console.error("[analyze] Analyze error:", errorMessage);

    const rateLimit = parseRateLimitError(error);
    if (rateLimit.isRateLimited) {
      const payload: ApiErrorPayload = {
        error: UI_TEXT[language].errors.rateLimited(rateLimit.retryAfterSeconds),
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
    if (isServiceUnavailableError(error)) {
      const payload: ApiErrorPayload = {
        error: UI_TEXT[language].errors.serviceUnavailable,
        code: "UNAVAILABLE",
      };
      return NextResponse.json(payload, { status: 503 });
    }
    const payload: ApiErrorPayload = {
      error:
        error instanceof Error ? error.message : "Failed to analyze label",
    };
    return NextResponse.json(payload, { status: 500 });
  }
}
