import {
  BASELINE_CLINICAL_SCORE,
  BENZOATE_ADDITIVE_CODES,
  CREDIT_FIBER_DIABETIC,
  CREDIT_FIBER_GENERAL,
  CREDIT_PROTEIN_GENERAL,
  CREDIT_PROTEIN_GYM,
  DIRECT_SUGAR_PATTERNS,
  GUT_EMULSIFIER_CODES,
  GUT_PRESERVATIVE_CODES,
  HIDDEN_SUGAR_PATTERNS,
  HIGH_FIBER_THRESHOLD_G,
  HIGH_PROTEIN_THRESHOLD_G,
  LOW_FIBER_MAIDA_THRESHOLD_G,
  NEURO_COLOUR_AND_SWEETENER_CODES,
  PALM_OIL_PATTERN,
  PENALTY_ADDITIVE_HIGH,
  PENALTY_ADDITIVE_HIGH_KIDS_EXTRA,
  PENALTY_ADDITIVE_LOW_KIDS_UNSAFE,
  PENALTY_ADDITIVE_MODERATE,
  PENALTY_ADDITIVE_MODERATE_KIDS_EXTRA,
  PENALTY_BENZOATE_VITAMIN_C,
  PENALTY_HIDDEN_SUGAR_CAP,
  PENALTY_HIDDEN_SUGAR_EACH,
  PENALTY_NON_TOP3_DIRECT_SUGAR_CAP,
  PENALTY_NON_TOP3_DIRECT_SUGAR_EACH,
  PENALTY_PALM_OIL_ANYWHERE,
  PENALTY_SAT_FAT_GENERAL,
  PENALTY_SAT_FAT_KIDS,
  PENALTY_SODIUM_GENERAL,
  PENALTY_SODIUM_STRICT,
  PENALTY_SUGAR_DIABETIC_CAUTION,
  PENALTY_SUGAR_GENERAL,
  PENALTY_SUGAR_STRICT,
  PENALTY_TOP3_MAIDA_GENERAL,
  PENALTY_TOP3_MAIDA_STRICT,
  PENALTY_TOP3_PALM_OIL,
  PENALTY_TOP3_SUGAR_DIABETIC,
  PENALTY_TOP3_SUGAR_GENERAL,
  PENALTY_TRANS_FAT,
  REFINED_FLOUR_PATTERN,
  RESIDUAL_DOWNGRADE_MIN_SCORE,
  SALT_EQUIVALENT_MULTIPLIER,
  SAT_FAT_HIGH_HEART_G,
  SAT_FAT_THRESHOLD_GENERAL_G,
  SAT_FAT_THRESHOLD_KIDS_G,
  SCORE_MAX,
  SCORE_MIN,
  SODIUM_HEAVY_CODES,
  SODIUM_ORGAN_IMPACT_GENERAL_MG,
  SODIUM_ORGAN_IMPACT_LOW_SODIUM_MG,
  SODIUM_THRESHOLD_GENERAL_MG,
  SODIUM_THRESHOLD_STRICT_MG,
  SUGAR_DIABETIC_CAUTION_G,
  SUGAR_HIGH_METABOLIC_GENERAL_G,
  SUGAR_THRESHOLD_GENERAL_G,
  SUGAR_THRESHOLD_STRICT_G,
  TRANS_FAT_THRESHOLD_G,
  VERDICT_CLEAN_MIN_SCORE,
  VERDICT_MODERATE_MIN_SCORE,
  VITAMIN_C_ADDITIVE_CODE,
} from "@/lib/constants";
import { FSSAI_INS_DATABASE } from "@/lib/insAdditives";
import type {
  ClassifiedIngredient,
  ClinicalEvaluationResult,
  ClinicalRuleAuditRow,
  DetectedSugarItem,
  EvaluateClinicalRulesParams,
  HfssHexagonWarning,
  MatchedInsAdditive,
  ProlongedUseImpact,
  Top3IngredientAlert,
} from "@/lib/types";

export { FSSAI_INS_DATABASE } from "@/lib/insAdditives";
export type {
  AdditiveRiskTier,
  ClassifiedIngredient,
  ClinicalEvaluationResult,
  ClinicalRuleAuditRow,
  DetectedSugarItem,
  EvaluateClinicalRulesParams,
  FssaiAdditiveEntry,
  HfssHexagonWarning,
  HfssWarningType,
  MatchedInsAdditive,
  ProlongedImpactSeverity,
  ProlongedOrganSystem,
  ProlongedUseImpact,
  RawNutritionPer100g,
  Top3IngredientAlert,
} from "@/lib/types";

interface ParsedIngredientEntry {
  rank: number;
  rawText: string;
  outerText: string;
  nestedSubIngredients: string[];
}

function splitTopLevelCommas(input: string): string[] {
  const parts: string[] = [];
  let current = "";
  let depth = 0;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (ch === "(") {
      depth++;
      current += ch;
    } else if (ch === ")") {
      depth = Math.max(0, depth - 1);
      current += ch;
    } else if (ch === "," && depth === 0) {
      const trimmed = current.trim();
      if (trimmed) parts.push(trimmed);
      current = "";
    } else {
      current += ch;
    }
  }

  const tail = current.trim();
  if (tail) parts.push(tail);
  return parts;
}

function parseRawIngredients(rawIngredients: string[]): ParsedIngredientEntry[] {
  const flattened = rawIngredients.flatMap((entry) =>
    splitTopLevelCommas(entry.trim())
  );

  return flattened
    .map((rawText, idx) => {
      const nestedSubIngredients: string[] = [];
      let outerText = "";
      let depth = 0;
      let parenBuffer = "";

      for (let i = 0; i < rawText.length; i++) {
        const ch = rawText[i];
        if (ch === "(") {
          if (depth === 0) {
            parenBuffer = "";
          } else {
            parenBuffer += ch;
          }
          depth++;
        } else if (ch === ")") {
          if (depth > 0) {
            depth--;
            if (depth === 0) {
              const subTokens = splitTopLevelCommas(parenBuffer);
              for (const sub of subTokens) {
                if (sub) nestedSubIngredients.push(sub);
              }
            } else {
              parenBuffer += ch;
            }
          }
        } else if (depth === 0) {
          outerText += ch;
        } else {
          parenBuffer += ch;
        }
      }

      return {
        rank: idx + 1,
        rawText,
        outerText: outerText.replace(/\s+/g, " ").trim(),
        nestedSubIngredients,
      };
    })
    .filter((entry) => entry.rawText.length > 0);
}

function detectSugarsInSegment(segment: string): {
  directLabels: string[];
  hiddenLabels: string[];
} {
  const hiddenLabels: string[] = [];
  let masked = segment;

  for (const { label, pattern } of HIDDEN_SUGAR_PATTERNS) {
    if (pattern.test(masked)) {
      hiddenLabels.push(label);
      const globalPattern = new RegExp(
        pattern.source,
        pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`
      );
      masked = masked.replace(globalPattern, " ");
    }
  }

  const directLabels: string[] = [];
  for (const { label, pattern } of DIRECT_SUGAR_PATTERNS) {
    if (pattern.test(masked)) {
      directLabels.push(label);
      const globalPattern = new RegExp(
        pattern.source,
        pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`
      );
      masked = masked.replace(globalPattern, " ");
    }
  }

  return { directLabels, hiddenLabels };
}

const ALIAS_LOOKUP = (() => {
  const map: Array<{ code: string; regex: RegExp }> = [];
  for (const [code, entry] of Object.entries(FSSAI_INS_DATABASE)) {
    for (const alias of entry.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      map.push({
        code,
        regex: new RegExp(`(?<![a-z0-9])${escaped}(?![a-z0-9])`, "i"),
      });
    }
  }
  return map;
})();

function normalizeInsCandidate(rawCode: string): string | null {
  const cleaned = rawCode
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");

  if (FSSAI_INS_DATABASE[cleaned]) {
    return cleaned;
  }

  // Strip parenthetical roman numeral sub-variants like 500(ii) -> 500, 339(iii) -> 339
  const baseWithoutRoman = cleaned.replace(/\([ivx]+\)$/i, "");
  if (FSSAI_INS_DATABASE[baseWithoutRoman]) {
    return baseWithoutRoman;
  }

  // Strip trailing single letter if base exists, e.g. 960a -> 960
  const baseDigits = cleaned.replace(/[a-z]+$/i, "");
  if (FSSAI_INS_DATABASE[baseDigits]) {
    return baseDigits;
  }

  return null;
}

/**
 * Extracts matched FSSAI INS codes from a single text line (ingredient or decoded code)
 * without producing false positives on standalone nutrition numbers (e.g., 100%, 200mg).
 *
 * @param text - Raw ingredient segment or decoded INS hint string.
 * @returns Deduplicated array of canonical INS codes found in `FSSAI_INS_DATABASE`.
 */
export function scanTextForFssaiAdditives(text: string): string[] {
  const matchedCodes = new Set<string>();
  const source = text.trim();
  if (!source) return [];

  // 1. Explicit INS / E prefix matches: INS 211, E211, E-322, INS 500(ii), INS 150d
  const prefixedRegex = /\b(?:INS|E)[\s-]*(\d{3,4}(?:\s*\([ivx]+\)|[a-z])?)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = prefixedRegex.exec(source)) !== null) {
    const resolved = normalizeInsCandidate(match[1]);
    if (resolved) matchedCodes.add(resolved);
  }

  // 2. Parenthesized additive lists: (211), (471, 476), (500(ii), 503(ii))
  const parenListRegex = /\(([^()]+(?:\([ivx]+\)[^()]*)*)\)/gi;
  while ((match = parenListRegex.exec(source)) !== null) {
    const inner = match[1];
    const tokenRegex =
      /\b(\d{3,4}(?:\([ivx]+\)|[a-z])?)\b(?!\s*(?:%|g\b|mg\b|mcg\b|µg\b|kg\b|ml\b|l\b|kcal\b|cal\b|iu\b))/gi;
    let tokenMatch: RegExpExecArray | null;
    while ((tokenMatch = tokenRegex.exec(inner)) !== null) {
      const resolved = normalizeInsCandidate(tokenMatch[1]);
      if (resolved) matchedCodes.add(resolved);
    }
  }

  // 3. Bare INS string when passed directly from decodedInsCodes (e.g. "211" or "500(ii)")
  if (/^\d{3,4}(?:\([ivx]+\)|[a-z])?$/i.test(source)) {
    const resolved = normalizeInsCandidate(source);
    if (resolved) matchedCodes.add(resolved);
  }

  // 4. Case-insensitive chemical name & alias matching
  for (const { code, regex } of ALIAS_LOOKUP) {
    if (regex.test(source)) {
      matchedCodes.add(code);
    }
  }

  return Array.from(matchedCodes);
}

/**
 * Deterministically evaluates nutrition values, ingredients, INS additives, and
 * active health profiles against FSSAI and ICMR-NIN clinical rules.
 *
 * @param params - Extracted nutrition table, raw ingredients, optional INS hints, profiles, and front claims.
 * @returns Deterministic cleanliness score (or `null` for front-only photos), warnings, audit trail, and prolonged-use projections.
 */
export function evaluateClinicalRules(
  params: EvaluateClinicalRulesParams
): ClinicalEvaluationResult {
  const {
    nutritionPer100g,
    rawIngredients,
    decodedInsHintCodes = [],
    activeProfiles,
    frontClaims = [],
    hasFrontClaims,
  } = params;

  const normalizedFrontClaims = frontClaims
    .map((c) => c.trim())
    .filter((c) => c.length > 0);
  const effectiveHasFrontClaims =
    Boolean(hasFrontClaims) || normalizedFrontClaims.length > 0;

  const hasAnyNutrition = [
    nutritionPer100g.calories,
    nutritionPer100g.total_sugar_g,
    nutritionPer100g.added_sugar_g,
    nutritionPer100g.saturated_fat_g,
    nutritionPer100g.trans_fat_g,
    nutritionPer100g.sodium_mg,
    nutritionPer100g.protein_g,
    nutritionPer100g.fiber_g,
  ].some((val) => typeof val === "number" && Number.isFinite(val));

  const parsedIngredients = parseRawIngredients(rawIngredients);
  const hasAnyIngredients = parsedIngredients.length > 0;

  const isFrontOnlyEstimate = !hasAnyNutrition && !hasAnyIngredients;
  const hasNoClaimsOrBackLabel =
    isFrontOnlyEstimate && !effectiveHasFrontClaims;

  if (isFrontOnlyEstimate) {
    const frontOnlyMessage = hasNoClaimsOrBackLabel
      ? "This front-pack photo contains no nutritional table, no ingredients list, and no front-of-pack health claims to audit. Please upload the back-of-pack nutrition and ingredients photo to generate a clinical FSSAI score."
      : "Front claims were detected, but nutritional values, ingredients, and FSSAI Red-Hexagon thresholds cannot be verified without uploading the back-of-pack photo.";

    return {
      cleanlinessScore: null,
      verdictLabel: "Insufficient Label Data",
      isFrontOnlyEstimate: true,
      hasNoClaimsOrBackLabel,
      hasFrontClaims: effectiveHasFrontClaims,
      frontClaims: normalizedFrontClaims,
      frontOnlyMessage,
      hfssHexagonWarnings: [],
      matchedInsAdditives: [],
      directSugarsFound: [],
      hiddenSugarsFound: [],
      top3Alerts: [],
      classifiedIngredients: [],
      ruleAuditTrail: [],
      prolongedUseImpacts: [],
      recommendedConsumptionFrequency: "Back Label Required",
      icmrNinDisclaimer:
        "ICMR-NIN Clinical Note: Upload the back-of-pack nutrition facts table and ingredients list to calculate a clinical score and prolonged-use organ impact prediction.",
      indexedAdditiveCount: Object.keys(FSSAI_INS_DATABASE).length,
    };
  }

  const isDiabetic = activeProfiles.includes("Diabetic");
  const isLowSodium = activeProfiles.includes("Low Sodium");
  const isGym = activeProfiles.includes("Gym / High Protein");
  const isKidsSafe = activeProfiles.includes("Kids-Safe");

  const ruleAuditTrail: ClinicalRuleAuditRow[] = [];
  let score = BASELINE_CLINICAL_SCORE;
  ruleAuditTrail.push({
    rule: "Minimally Processed Baseline",
    detail: "Starting clinical score for whole / minimally processed foods",
    pointsDelta: BASELINE_CLINICAL_SCORE,
    category: "baseline",
  });

  // Scan ingredients first so HFSS sugar checks can distinguish intrinsic fruit/date sugars
  // from added/refined sugars when `added_sugar_g` is declared per FSSAI rules.
  const directSugarsFound: DetectedSugarItem[] = [];
  const hiddenSugarsFound: DetectedSugarItem[] = [];
  const directSugarDedupe = new Set<string>();
  const hiddenSugarDedupe = new Set<string>();
  const top3Alerts: Top3IngredientAlert[] = [];
  const top3Dedupe = new Set<string>();
  const classifiedIngredients: ClassifiedIngredient[] = [];
  const matchedMap = new Map<string, MatchedInsAdditive>();

  let hasPalmOilAnywhere = false;
  let hasMaidaAnywhere = false;

  for (const item of parsedIngredients) {
    const rolesSet = new Set<string>();
    const segments: Array<{ text: string; isNested: boolean }> = [
      ...(item.outerText ? [{ text: item.outerText, isNested: false }] : []),
      ...item.nestedSubIngredients.map((sub) => ({ text: sub, isNested: true })),
    ];

    const insCodes = scanTextForFssaiAdditives(item.rawText);
    for (const code of insCodes) {
      rolesSet.add(`FSSAI Additive (INS ${code})`);
      if (!matchedMap.has(code)) {
        const entry = FSSAI_INS_DATABASE[code];
        matchedMap.set(code, {
          code: entry.code,
          name: entry.name,
          category: entry.category,
          riskTier: entry.riskTier,
          kidsSafe: entry.kidsSafe,
          regulatoryNote: entry.regulatoryNote,
          matchedIn: item.rawText,
        });
      }
    }

    for (const seg of segments) {
      const { directLabels, hiddenLabels } = detectSugarsInSegment(seg.text);

      for (const label of hiddenLabels) {
        rolesSet.add("Hidden Sugar / Syrup");
        const key = `${item.rank}|${seg.text.toLowerCase()}|${label}`;
        if (!hiddenSugarDedupe.has(key)) {
          hiddenSugarDedupe.add(key);
          hiddenSugarsFound.push({
            ingredient: seg.text,
            canonicalType: label,
            rank: item.rank,
            isNested: seg.isNested,
          });
        }
        if (item.rank <= 3) {
          const alertKey = `${item.rank}|hidden_sugar|${seg.text.toLowerCase()}`;
          if (!top3Dedupe.has(alertKey)) {
            top3Dedupe.add(alertKey);
            const pos = item.rank as 1 | 2 | 3;
            const displayName = seg.isNested ? seg.text : item.rawText;
            top3Alerts.push({
              position: pos,
              ingredient: displayName,
              flagType: "hidden_sugar",
              reason: `Ingredient #${pos} by weight is a hidden sugar/syrup (${displayName})`,
            });
          }
        }
      }

      for (const label of directLabels) {
        rolesSet.add("Direct Added Sugar");
        const key = `${item.rank}|${seg.text.toLowerCase()}|${label}`;
        if (!directSugarDedupe.has(key)) {
          directSugarDedupe.add(key);
          directSugarsFound.push({
            ingredient: seg.text,
            canonicalType: label,
            rank: item.rank,
            isNested: seg.isNested,
          });
        }
        if (item.rank <= 3) {
          const alertKey = `${item.rank}|direct_sugar|${seg.text.toLowerCase()}`;
          if (!top3Dedupe.has(alertKey)) {
            top3Dedupe.add(alertKey);
            const pos = item.rank as 1 | 2 | 3;
            const displayName = seg.isNested ? seg.text : item.rawText;
            top3Alerts.push({
              position: pos,
              ingredient: displayName,
              flagType: "direct_sugar",
              reason: `Ingredient #${pos} by weight is added sugar (${displayName})`,
            });
          }
        }
      }

      if (REFINED_FLOUR_PATTERN.test(seg.text)) {
        hasMaidaAnywhere = true;
        rolesSet.add("Refined Flour");
        if (item.rank <= 3) {
          const alertKey = `${item.rank}|refined_flour`;
          if (!top3Dedupe.has(alertKey)) {
            top3Dedupe.add(alertKey);
            const pos = item.rank as 1 | 2 | 3;
            const displayName = seg.isNested ? seg.text : item.rawText;
            top3Alerts.push({
              position: pos,
              ingredient: displayName,
              flagType: "refined_flour",
              reason: `Ingredient #${pos} by weight is refined flour (${displayName})`,
            });
          }
        }
      }

      if (PALM_OIL_PATTERN.test(seg.text)) {
        hasPalmOilAnywhere = true;
        rolesSet.add("Palm / Hydrogenated Fat");
        if (item.rank <= 3) {
          const alertKey = `${item.rank}|palm_oil|${seg.text.toLowerCase()}`;
          if (!top3Dedupe.has(alertKey)) {
            top3Dedupe.add(alertKey);
            const pos = item.rank as 1 | 2 | 3;
            const displayName = seg.isNested ? seg.text : item.rawText;
            top3Alerts.push({
              position: pos,
              ingredient: displayName,
              flagType: "palm_oil",
              reason: `Ingredient #${pos} by weight is palm oil (${displayName})`,
            });
          }
        }
      }
    }

    const roles =
      rolesSet.size > 0
        ? Array.from(rolesSet)
        : ["Base / Natural Ingredient"];

    classifiedIngredients.push({
      rank: item.rank,
      ingredient: item.rawText,
      roles,
      primaryRole: roles[0],
    });
  }

  // 1. FSSAI / ICMR-NIN Red-Hexagon HFSS Nutrient Triggers
  const hfssHexagonWarnings: HfssHexagonWarning[] = [];

  const sugarThreshold =
    isDiabetic || isKidsSafe
      ? SUGAR_THRESHOLD_STRICT_G
      : SUGAR_THRESHOLD_GENERAL_G;
  const sugarProfileTag = isDiabetic
    ? "Diabetic"
    : isKidsSafe
      ? "Kids-Safe"
      : "FSSAI/ICMR-NIN";

  const hasProvidedTotalSugar =
    typeof nutritionPer100g.total_sugar_g === "number" &&
    Number.isFinite(nutritionPer100g.total_sugar_g);
  const hasProvidedAddedSugar =
    typeof nutritionPer100g.added_sugar_g === "number" &&
    Number.isFinite(nutritionPer100g.added_sugar_g);
  const hasRefinedOrAddedSugarIngredients =
    directSugarsFound.length > 0 || hiddenSugarsFound.length > 0;
  const useAddedSugarForIntrinsicCheck =
    !isDiabetic &&
    !isKidsSafe &&
    hasProvidedAddedSugar &&
    !hasRefinedOrAddedSugarIngredients;

  const measuredSugarForRules = useAddedSugarForIntrinsicCheck
    ? (nutritionPer100g.added_sugar_g as number)
    : hasProvidedTotalSugar
      ? (nutritionPer100g.total_sugar_g as number)
      : hasProvidedAddedSugar
        ? (nutritionPer100g.added_sugar_g as number)
        : null;

  if (measuredSugarForRules !== null) {
    const sugarVal = measuredSugarForRules;
    const intrinsicContextNote =
      useAddedSugarForIntrinsicCheck && hasProvidedTotalSugar
        ? ` (Added Sugar evaluated; intrinsic Total Sugar ${nutritionPer100g.total_sugar_g}g/100g)`
        : "";
    if (sugarVal > sugarThreshold) {
      hfssHexagonWarnings.push({
        type: "HIGH IN TOTAL SUGAR",
        measuredValue: `${sugarVal}g/100g`,
        thresholdValue: `> ${sugarThreshold}g/100g`,
        profileTriggered: sugarProfileTag,
      });
      const penalty =
        isDiabetic || isKidsSafe ? PENALTY_SUGAR_STRICT : PENALTY_SUGAR_GENERAL;
      score += penalty;
      ruleAuditTrail.push({
        rule: "HFSS Total Sugar Check",
        detail: `${sugarVal}g/100g vs ${sugarProfileTag} limit <= ${sugarThreshold}g/100g (EXCEEDED)${intrinsicContextNote}`,
        pointsDelta: penalty,
        category: "hfss",
      });
    } else if (isDiabetic && sugarVal > SUGAR_DIABETIC_CAUTION_G) {
      score += PENALTY_SUGAR_DIABETIC_CAUTION;
      ruleAuditTrail.push({
        rule: "HFSS Total Sugar Check (Diabetic Caution)",
        detail: `${sugarVal}g/100g vs ideal Diabetic limit <= ${SUGAR_DIABETIC_CAUTION_G}g/100g (HFSS limit <= ${sugarThreshold}g/100g)`,
        pointsDelta: PENALTY_SUGAR_DIABETIC_CAUTION,
        category: "hfss",
      });
    } else {
      ruleAuditTrail.push({
        rule: "HFSS Total Sugar Check",
        detail: `${sugarVal}g/100g vs ${sugarProfileTag} limit <= ${sugarThreshold}g/100g (Within limit)${intrinsicContextNote}`,
        pointsDelta: 0,
        category: "hfss",
      });
    }
  } else {
    ruleAuditTrail.push({
      rule: "HFSS Total Sugar Check",
      detail: `Not listed on Nutrition Facts table (${sugarProfileTag} limit <= ${sugarThreshold}g/100g)`,
      pointsDelta: 0,
      category: "hfss",
    });
  }

  const sodiumThreshold =
    isLowSodium || isKidsSafe
      ? SODIUM_THRESHOLD_STRICT_MG
      : SODIUM_THRESHOLD_GENERAL_MG;
  const sodiumProfileTag = isLowSodium
    ? "Low Sodium"
    : isKidsSafe
      ? "Kids-Safe"
      : "FSSAI/ICMR-NIN";
  const thresholdSalt = (
    (sodiumThreshold * SALT_EQUIVALENT_MULTIPLIER) /
    1000
  ).toFixed(2);

  if (
    typeof nutritionPer100g.sodium_mg === "number" &&
    Number.isFinite(nutritionPer100g.sodium_mg)
  ) {
    const sodiumVal = nutritionPer100g.sodium_mg;
    const saltEquiv = (
      (sodiumVal * SALT_EQUIVALENT_MULTIPLIER) /
      1000
    ).toFixed(2);
    if (sodiumVal > sodiumThreshold) {
      hfssHexagonWarnings.push({
        type: "HIGH IN SALT / SODIUM",
        measuredValue: `${sodiumVal}mg sodium (${saltEquiv}g salt)/100g`,
        thresholdValue: `> ${sodiumThreshold}mg (${thresholdSalt}g salt)/100g`,
        profileTriggered: sodiumProfileTag,
      });
      const penalty =
        isLowSodium || isKidsSafe
          ? PENALTY_SODIUM_STRICT
          : PENALTY_SODIUM_GENERAL;
      score += penalty;
      ruleAuditTrail.push({
        rule: "HFSS Salt / Sodium Check",
        detail: `${sodiumVal}mg/100g (${saltEquiv}g salt) vs ${sodiumProfileTag} limit <= ${sodiumThreshold}mg/100g (${thresholdSalt}g salt) (EXCEEDED)`,
        pointsDelta: penalty,
        category: "hfss",
      });
    } else {
      ruleAuditTrail.push({
        rule: "HFSS Salt / Sodium Check",
        detail: `${sodiumVal}mg/100g (${saltEquiv}g salt) vs ${sodiumProfileTag} limit <= ${sodiumThreshold}mg/100g (${thresholdSalt}g salt) (Within limit)`,
        pointsDelta: 0,
        category: "hfss",
      });
    }
  } else {
    ruleAuditTrail.push({
      rule: "HFSS Salt / Sodium Check",
      detail: `Not listed on Nutrition Facts table (${sodiumProfileTag} limit <= ${sodiumThreshold}mg/100g)`,
      pointsDelta: 0,
      category: "hfss",
    });
  }

  const satFatThreshold = isKidsSafe
    ? SAT_FAT_THRESHOLD_KIDS_G
    : SAT_FAT_THRESHOLD_GENERAL_G;
  const satFatProfileTag = isKidsSafe ? "Kids-Safe" : "FSSAI/ICMR-NIN";

  if (
    typeof nutritionPer100g.saturated_fat_g === "number" &&
    Number.isFinite(nutritionPer100g.saturated_fat_g)
  ) {
    const satFatVal = nutritionPer100g.saturated_fat_g;
    if (satFatVal > satFatThreshold) {
      hfssHexagonWarnings.push({
        type: "HIGH IN SATURATED FAT",
        measuredValue: `${satFatVal}g/100g`,
        thresholdValue: `> ${satFatThreshold}g/100g`,
        profileTriggered: satFatProfileTag,
      });
      const penalty = isKidsSafe ? PENALTY_SAT_FAT_KIDS : PENALTY_SAT_FAT_GENERAL;
      score += penalty;
      ruleAuditTrail.push({
        rule: "HFSS Saturated Fat Check",
        detail: `${satFatVal}g/100g vs ${satFatProfileTag} limit <= ${satFatThreshold}g/100g (EXCEEDED)`,
        pointsDelta: penalty,
        category: "hfss",
      });
    } else {
      ruleAuditTrail.push({
        rule: "HFSS Saturated Fat Check",
        detail: `${satFatVal}g/100g vs ${satFatProfileTag} limit <= ${satFatThreshold}g/100g (Within limit)`,
        pointsDelta: 0,
        category: "hfss",
      });
    }
  } else {
    ruleAuditTrail.push({
      rule: "HFSS Saturated Fat Check",
      detail: `Not listed on Nutrition Facts table (${satFatProfileTag} limit <= ${satFatThreshold}g/100g)`,
      pointsDelta: 0,
      category: "hfss",
    });
  }

  // 2. Trans Fat Check
  if (
    typeof nutritionPer100g.trans_fat_g === "number" &&
    Number.isFinite(nutritionPer100g.trans_fat_g)
  ) {
    const transVal = nutritionPer100g.trans_fat_g;
    if (transVal > TRANS_FAT_THRESHOLD_G) {
      score += PENALTY_TRANS_FAT;
      ruleAuditTrail.push({
        rule: "FSSAI Trans Fat Check",
        detail: `${transVal}g/100g vs FSSAI/ICMR-NIN limit <= ${TRANS_FAT_THRESHOLD_G}g/100g (EXCEEDED)`,
        pointsDelta: PENALTY_TRANS_FAT,
        category: "hfss",
      });
    } else {
      ruleAuditTrail.push({
        rule: "FSSAI Trans Fat Check",
        detail: `${transVal}g/100g vs FSSAI/ICMR-NIN limit <= ${TRANS_FAT_THRESHOLD_G}g/100g (Within limit)`,
        pointsDelta: 0,
        category: "hfss",
      });
    }
  } else {
    ruleAuditTrail.push({
      rule: "FSSAI Trans Fat Check",
      detail: `Not listed on Nutrition Facts table (FSSAI/ICMR-NIN limit <= ${TRANS_FAT_THRESHOLD_G}g/100g)`,
      pointsDelta: 0,
      category: "hfss",
    });
  }

  // 3. Apply Ingredient Penalties (ingredients already parsed & scanned above)

  if (hasPalmOilAnywhere) {
    score += PENALTY_PALM_OIL_ANYWHERE;
    ruleAuditTrail.push({
      rule: "Refined Palm Oil / Vanaspati Detected",
      detail: "Contains palmolein, palm oil, or hydrogenated vegetable fat",
      pointsDelta: PENALTY_PALM_OIL_ANYWHERE,
      category: "ingredient",
    });
  }

  for (const alert of top3Alerts) {
    if (alert.flagType === "direct_sugar") {
      const delta = isDiabetic
        ? PENALTY_TOP3_SUGAR_DIABETIC
        : PENALTY_TOP3_SUGAR_GENERAL;
      score += delta;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Added Sugar)`,
        detail: alert.reason,
        pointsDelta: delta,
        category: "ingredient",
      });
    } else if (alert.flagType === "hidden_sugar") {
      const delta = isDiabetic
        ? PENALTY_TOP3_SUGAR_DIABETIC
        : PENALTY_TOP3_SUGAR_GENERAL;
      score += delta;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Hidden Sugar/Syrup)`,
        detail: alert.reason,
        pointsDelta: delta,
        category: "ingredient",
      });
    } else if (alert.flagType === "refined_flour") {
      const delta =
        isDiabetic || isGym
          ? PENALTY_TOP3_MAIDA_STRICT
          : PENALTY_TOP3_MAIDA_GENERAL;
      score += delta;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Refined Flour)`,
        detail: alert.reason,
        pointsDelta: delta,
        category: "ingredient",
      });
    } else if (alert.flagType === "palm_oil") {
      score += PENALTY_TOP3_PALM_OIL;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Palm Oil)`,
        detail: alert.reason,
        pointsDelta: PENALTY_TOP3_PALM_OIL,
        category: "ingredient",
      });
    }
  }

  const nonTop3DirectSugars = directSugarsFound.filter((s) => s.rank > 3);
  if (nonTop3DirectSugars.length > 0) {
    const directPenalty = -Math.min(
      PENALTY_NON_TOP3_DIRECT_SUGAR_CAP,
      nonTop3DirectSugars.length * PENALTY_NON_TOP3_DIRECT_SUGAR_EACH
    );
    score += directPenalty;
    ruleAuditTrail.push({
      rule: "Direct Added Sugar Detected",
      detail: nonTop3DirectSugars
        .map((s) => `${s.ingredient} (Rank #${s.rank})`)
        .join(", "),
      pointsDelta: directPenalty,
      category: "ingredient",
    });
  }

  if (hiddenSugarsFound.length > 0) {
    const sugarAliasPenalty = -Math.min(
      PENALTY_HIDDEN_SUGAR_CAP,
      hiddenSugarsFound.length * PENALTY_HIDDEN_SUGAR_EACH
    );
    score += sugarAliasPenalty;
    ruleAuditTrail.push({
      rule: "Hidden Sugar / Syrup Aliases Detected",
      detail: hiddenSugarsFound
        .map((s) => `${s.ingredient} [${s.canonicalType}, Rank #${s.rank}]`)
        .join(", "),
      pointsDelta: sugarAliasPenalty,
      category: "ingredient",
    });
  }

  for (const hintCode of decodedInsHintCodes) {
    const codes = scanTextForFssaiAdditives(hintCode);
    for (const code of codes) {
      if (!matchedMap.has(code)) {
        const entry = FSSAI_INS_DATABASE[code];
        matchedMap.set(code, {
          code: entry.code,
          name: entry.name,
          category: entry.category,
          riskTier: entry.riskTier,
          kidsSafe: entry.kidsSafe,
          regulatoryNote: entry.regulatoryNote,
          matchedIn: hintCode,
        });
      }
    }
  }

  const matchedInsAdditives = Array.from(matchedMap.values());

  for (const additive of matchedInsAdditives) {
    if (additive.riskTier === "high") {
      const kidsPenalty =
        isKidsSafe && !additive.kidsSafe ? PENALTY_ADDITIVE_HIGH_KIDS_EXTRA : 0;
      const totalPenalty = PENALTY_ADDITIVE_HIGH + kidsPenalty;
      score += totalPenalty;
      ruleAuditTrail.push({
        rule: `High-Risk Additive: INS ${additive.code} (${additive.name})`,
        detail:
          kidsPenalty < 0
            ? `${additive.category} — flagged unsafe for Kids-Safe profile`
            : `${additive.category} — high clinical caution`,
        pointsDelta: totalPenalty,
        category: "additive",
      });
    } else if (additive.riskTier === "moderate") {
      const kidsPenalty =
        isKidsSafe && !additive.kidsSafe
          ? PENALTY_ADDITIVE_MODERATE_KIDS_EXTRA
          : 0;
      const totalPenalty = PENALTY_ADDITIVE_MODERATE + kidsPenalty;
      score += totalPenalty;
      ruleAuditTrail.push({
        rule: `Moderate-Risk Additive: INS ${additive.code} (${additive.name})`,
        detail:
          kidsPenalty < 0
            ? `${additive.category} — extra caution for Kids-Safe profile`
            : `${additive.category} — moderate ultra-processed additive`,
        pointsDelta: totalPenalty,
        category: "additive",
      });
    } else if (isKidsSafe && !additive.kidsSafe) {
      score += PENALTY_ADDITIVE_LOW_KIDS_UNSAFE;
      ruleAuditTrail.push({
        rule: `Kids-Safe Caution: INS ${additive.code} (${additive.name})`,
        detail: "Additive is flagged unsuitable for children",
        pointsDelta: PENALTY_ADDITIVE_LOW_KIDS_UNSAFE,
        category: "additive",
      });
    }
  }

  // Special combined chemical interaction: Benzoate (210/211/212) + Ascorbic Acid (300)
  const hasBenzoate = Array.from(BENZOATE_ADDITIVE_CODES).some((code) =>
    matchedMap.has(code)
  );
  const hasVitaminC = matchedMap.has(VITAMIN_C_ADDITIVE_CODE);
  if (hasBenzoate && hasVitaminC) {
    score += PENALTY_BENZOATE_VITAMIN_C;
    ruleAuditTrail.push({
      rule: "Benzoate + Vitamin C Benzene Caution",
      detail:
        "Benzoate preservative combined with Ascorbic Acid (INS 300) may form trace benzene under heat/light",
      pointsDelta: PENALTY_BENZOATE_VITAMIN_C,
      category: "additive",
    });
  }

  // 5. Positive Nutrition Credits
  if (
    typeof nutritionPer100g.protein_g === "number" &&
    Number.isFinite(nutritionPer100g.protein_g) &&
    nutritionPer100g.protein_g >= HIGH_PROTEIN_THRESHOLD_G
  ) {
    const credit = isGym ? CREDIT_PROTEIN_GYM : CREDIT_PROTEIN_GENERAL;
    score += credit;
    ruleAuditTrail.push({
      rule: isGym
        ? "High Protein Credit (Gym / High Protein Boost)"
        : "High Protein Density Credit",
      detail: `${nutritionPer100g.protein_g}g/100g protein (>= ${HIGH_PROTEIN_THRESHOLD_G}g/100g)`,
      pointsDelta: credit,
      category: "nutrition_credit",
    });
  }

  if (
    typeof nutritionPer100g.fiber_g === "number" &&
    Number.isFinite(nutritionPer100g.fiber_g) &&
    nutritionPer100g.fiber_g >= HIGH_FIBER_THRESHOLD_G
  ) {
    const credit = isDiabetic ? CREDIT_FIBER_DIABETIC : CREDIT_FIBER_GENERAL;
    score += credit;
    ruleAuditTrail.push({
      rule: isDiabetic
        ? "High Dietary Fibre Credit (Diabetic Glycemic Buffer)"
        : "High Dietary Fibre Credit",
      detail: `${nutritionPer100g.fiber_g}g/100g dietary fibre (>= ${HIGH_FIBER_THRESHOLD_G}g/100g)`,
      pointsDelta: credit,
      category: "nutrition_credit",
    });
  }

  const cleanlinessScore = Math.max(
    SCORE_MIN,
    Math.min(SCORE_MAX, Math.round(score))
  );

  // 6. Deterministic Prolonged-Consumption & Organ-System Health Impact Predictor
  const prolongedUseImpacts: ProlongedUseImpact[] = [];

  // 6a. Metabolic & Blood Sugar
  const top3MaidaAlerts = top3Alerts.filter(
    (a) => a.flagType === "refined_flour"
  );
  const sugarVal = nutritionPer100g.total_sugar_g;
  const hasHighSugarNum =
    typeof sugarVal === "number" &&
    Number.isFinite(sugarVal) &&
    sugarVal > SUGAR_HIGH_METABOLIC_GENERAL_G;
  const hasDiabeticSugarTrigger =
    isDiabetic &&
    typeof sugarVal === "number" &&
    Number.isFinite(sugarVal) &&
    sugarVal > SUGAR_THRESHOLD_STRICT_G;

  if (
    hasHighSugarNum ||
    hasDiabeticSugarTrigger ||
    directSugarsFound.length > 0 ||
    hiddenSugarsFound.length > 0 ||
    top3MaidaAlerts.length > 0
  ) {
    const triggers: string[] = [];
    if (
      typeof sugarVal === "number" &&
      Number.isFinite(sugarVal) &&
      (sugarVal > SUGAR_HIGH_METABOLIC_GENERAL_G ||
        (isDiabetic && sugarVal > SUGAR_THRESHOLD_STRICT_G))
    ) {
      triggers.push(`Total Sugar ${sugarVal}g/100g`);
    }
    for (const ds of directSugarsFound) {
      triggers.push(`${ds.ingredient} (#${ds.rank})`);
    }
    for (const hs of hiddenSugarsFound) {
      triggers.push(`${hs.ingredient} (#${hs.rank})`);
    }
    for (const maidaAlert of top3MaidaAlerts) {
      triggers.push(`Refined Flour (#${maidaAlert.position})`);
    }

    const isHighMetabolic =
      (typeof sugarVal === "number" &&
        Number.isFinite(sugarVal) &&
        sugarVal >
          (isDiabetic ? SUGAR_THRESHOLD_STRICT_G : SUGAR_THRESHOLD_GENERAL_G)) ||
      (isDiabetic &&
        (directSugarsFound.length > 0 ||
          hiddenSugarsFound.length > 0 ||
          top3MaidaAlerts.length > 0)) ||
      (top3Alerts.some(
        (a) => a.flagType === "direct_sugar" || a.flagType === "hidden_sugar"
      ) &&
        top3MaidaAlerts.length > 0);

    prolongedUseImpacts.push({
      organSystem: "Metabolic & Blood Sugar",
      severity: isHighMetabolic ? "High Risk" : "Moderate Risk",
      triggeredBy: Array.from(new Set(triggers)),
      shortTermEffect: isDiabetic
        ? "Diabetic alert: triggers a rapid post-meal blood glucose spike, sharp insulin surge, and rebound fatigue."
        : "Causes a rapid blood glucose surge followed by an insulin spike and energy crash within 60–90 minutes.",
      longTermImpact: isDiabetic
        ? "Daily consumption over 6–24+ months accelerates insulin resistance, visceral fat storage, fatty liver progression, and poor HbA1c / Type-2 diabetes control (ICMR-NIN Guidelines)."
        : "Daily consumption over 6–24+ months promotes repeated insulin spikes, visceral fat accumulation, fatty liver risk, and elevated Type-2 diabetes risk (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: isHighMetabolic
        ? "Occasional Treat Only (≤ 1–2x / week)"
        : "Limit to Small Portions (2–3x / week)",
    });
  }

  // 6b. Heart & Cholesterol
  const satFatVal = nutritionPer100g.saturated_fat_g;
  const transFatVal = nutritionPer100g.trans_fat_g;
  const hasHighSatFat =
    typeof satFatVal === "number" &&
    Number.isFinite(satFatVal) &&
    satFatVal > SAT_FAT_THRESHOLD_GENERAL_G;
  const hasHighTransFat =
    typeof transFatVal === "number" &&
    Number.isFinite(transFatVal) &&
    transFatVal > TRANS_FAT_THRESHOLD_G;

  if (hasHighSatFat || hasHighTransFat || hasPalmOilAnywhere) {
    const triggers: string[] = [];
    if (hasHighSatFat) {
      triggers.push(`Saturated Fat ${satFatVal}g/100g`);
    }
    if (hasHighTransFat) {
      triggers.push(`Trans Fat ${transFatVal}g/100g`);
    }
    const top3Palm = top3Alerts.filter((a) => a.flagType === "palm_oil");
    if (top3Palm.length > 0) {
      for (const p of top3Palm) {
        triggers.push(`Palm Oil (#${p.position})`);
      }
    } else if (hasPalmOilAnywhere) {
      triggers.push("Refined Palm Oil / Vanaspati");
    }

    const isHighHeart =
      hasHighTransFat ||
      (typeof satFatVal === "number" && satFatVal > SAT_FAT_HIGH_HEART_G) ||
      (hasHighSatFat && hasPalmOilAnywhere);

    prolongedUseImpacts.push({
      organSystem: "Heart & Cholesterol",
      severity: isHighHeart ? "High Risk" : "Moderate Risk",
      triggeredBy: Array.from(new Set(triggers)),
      shortTermEffect:
        "Increases post-meal lipid load and causes temporary arterial endothelial stiffness during digestion.",
      longTermImpact:
        "Daily consumption over 6–24+ months elevates LDL ('bad') cholesterol, promotes arterial plaque buildup, and adds long-term cardiovascular strain (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: isHighHeart
        ? "Occasional Treat Only (≤ 1–2x / week)"
        : "Limit to Small Portions (2–3x / week)",
    });
  }

  // 6c. Gut Microbiome & Digestion
  const matchedGutAdditives = matchedInsAdditives.filter(
    (a) => GUT_EMULSIFIER_CODES.has(a.code) || GUT_PRESERVATIVE_CODES.has(a.code)
  );
  const fiberVal = nutritionPer100g.fiber_g;
  const hasLowFiberWithMaida =
    hasMaidaAnywhere &&
    typeof fiberVal === "number" &&
    Number.isFinite(fiberVal) &&
    fiberVal < LOW_FIBER_MAIDA_THRESHOLD_G;

  if (matchedGutAdditives.length > 0 || hasLowFiberWithMaida) {
    const triggers: string[] = matchedGutAdditives.map(
      (a) => `INS ${a.code} (${a.name})`
    );
    if (hasLowFiberWithMaida) {
      triggers.push(`Low Fibre (${fiberVal}g/100g) + Refined Maida`);
    }

    const isHighGut =
      matchedGutAdditives.length >= 2 ||
      (matchedGutAdditives.length >= 1 && hasLowFiberWithMaida);

    prolongedUseImpacts.push({
      organSystem: "Gut Microbiome & Digestion",
      severity: isHighGut ? "High Risk" : "Moderate Risk",
      triggeredBy: Array.from(new Set(triggers)),
      shortTermEffect:
        "Slows gastric transit and can trigger post-meal bloating, heaviness, or mild gastric acidity.",
      longTermImpact:
        "Prolonged daily intake over 6–24+ months irritates the gut mucosal barrier, lowers beneficial microbiome diversity, and promotes chronic bloating, acidity, and sluggish digestion (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: isHighGut
        ? "Occasional Treat Only (≤ 1–2x / week)"
        : "Limit to Small Portions (2–3x / week)",
    });
  }

  // 6d. Blood Pressure & Kidneys
  const sodiumVal = nutritionPer100g.sodium_mg;
  const matchedSodiumAdditives = matchedInsAdditives.filter((a) =>
    SODIUM_HEAVY_CODES.has(a.code)
  );
  const hasElevatedSodium =
    typeof sodiumVal === "number" &&
    Number.isFinite(sodiumVal) &&
    sodiumVal >
      (isLowSodium
        ? SODIUM_ORGAN_IMPACT_LOW_SODIUM_MG
        : SODIUM_ORGAN_IMPACT_GENERAL_MG);

  if (hasElevatedSodium || matchedSodiumAdditives.length > 0) {
    const triggers: string[] = [];
    if (hasElevatedSodium) {
      triggers.push(`Sodium ${sodiumVal}mg/100g`);
    }
    for (const sa of matchedSodiumAdditives) {
      triggers.push(`INS ${sa.code} (${sa.name})`);
    }

    const isHighBp =
      (typeof sodiumVal === "number" &&
        Number.isFinite(sodiumVal) &&
        sodiumVal >
          (isLowSodium
            ? SODIUM_THRESHOLD_STRICT_MG
            : SODIUM_THRESHOLD_GENERAL_MG)) ||
      (isLowSodium && matchedSodiumAdditives.length > 0) ||
      matchedSodiumAdditives.length >= 2;

    prolongedUseImpacts.push({
      organSystem: "Blood Pressure & Kidneys",
      severity: isHighBp ? "High Risk" : "Moderate Risk",
      triggeredBy: Array.from(new Set(triggers)),
      shortTermEffect: isLowSodium
        ? "Low Sodium alert: causes immediate fluid retention, increased thirst, and a transient blood-pressure bump."
        : "Triggers short-term water retention, increased thirst, and mild post-meal blood pressure elevation.",
      longTermImpact: isLowSodium
        ? "Daily intake over 6–24+ months drives chronic fluid retention, arterial stiffness, worsening hypertension, and elevated kidney filtration strain—unsuitable for Low Sodium diets (ICMR-NIN Guidelines)."
        : "Daily consumption over 6–24+ months contributes to chronic water retention, arterial stiffness, elevated hypertension risk, and added renal filtration workload (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: isHighBp
        ? "Occasional Treat Only (≤ 1–2x / week)"
        : "Limit to Small Portions (2–3x / week)",
    });
  }

  // 6e. Child Focus & Neuro-Behavior
  const matchedChildAdditives = matchedInsAdditives.filter(
    (a) =>
      NEURO_COLOUR_AND_SWEETENER_CODES.has(a.code) ||
      (isKidsSafe && !a.kidsSafe)
  );
  const hasKidsSugarTrigger =
    isKidsSafe &&
    ((typeof sugarVal === "number" &&
      Number.isFinite(sugarVal) &&
      sugarVal > SUGAR_THRESHOLD_STRICT_G) ||
      directSugarsFound.length > 0 ||
      hiddenSugarsFound.length > 0);

  if (matchedChildAdditives.length > 0 || hasKidsSugarTrigger) {
    const triggers: string[] = matchedChildAdditives.map(
      (a) => `INS ${a.code} (${a.name})`
    );
    if (hasKidsSugarTrigger) {
      if (typeof sugarVal === "number" && sugarVal > SUGAR_THRESHOLD_STRICT_G) {
        triggers.push(`Total Sugar ${sugarVal}g/100g`);
      } else {
        triggers.push("Added / Hidden Sugars");
      }
    }

    const isHighChild =
      matchedChildAdditives.some((a) => !a.kidsSafe) ||
      (isKidsSafe &&
        typeof sugarVal === "number" &&
        Number.isFinite(sugarVal) &&
        sugarVal > SUGAR_HIGH_METABOLIC_GENERAL_G);

    prolongedUseImpacts.push({
      organSystem: "Child Focus & Neuro-Behavior",
      severity: isHighChild ? "High Risk" : "Moderate Risk",
      triggeredBy: Array.from(new Set(triggers)),
      shortTermEffect:
        "Can cause brief hyperactivity/restlessness, attention dips, and rapid sugar highs/crashes in children.",
      longTermImpact:
        "Habitual intake over 6–24+ months reinforces early sweet-taste conditioning and exposes children to FSSAI Schedule II dye/sweetener attention and metabolic cautions (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: isHighChild
        ? "Occasional Treat Only (≤ 1–2x / week)"
        : "Limit to Small Portions (2–3x / week)",
    });
  } else if (isKidsSafe) {
    prolongedUseImpacts.push({
      organSystem: "Child Focus & Neuro-Behavior",
      severity: "Low / Safe",
      triggeredBy: ["No synthetic dyes, artificial sweeteners, or excess sugars"],
      shortTermEffect:
        "Steady energy release without synthetic dye or artificial sweetener stimulation.",
      longTermImpact:
        "Supports healthy taste-palate development and stable classroom attention when eaten as part of balanced Indian meals (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: "Suitable for Regular Intake",
    });
  }

  // Align organ-system impact cards with high-scoring clean whole foods:
  // When score >= 85 and neither HFSS limits nor high-risk INS codes fired,
  // suppress standalone Blood Pressure warnings and downgrade any residual note
  // into a neutral portion-guidance note.
  const hasAnyHfssLimitTriggered = hfssHexagonWarnings.length > 0;
  const hasAnyHighRiskInsCode = matchedInsAdditives.some(
    (a) => a.riskTier === "high"
  );
  const shouldDowngradeResidualImpacts =
    cleanlinessScore >= RESIDUAL_DOWNGRADE_MIN_SCORE &&
    !hasAnyHfssLimitTriggered &&
    !hasAnyHighRiskInsCode;

  if (shouldDowngradeResidualImpacts) {
    for (let i = prolongedUseImpacts.length - 1; i >= 0; i--) {
      if (prolongedUseImpacts[i].organSystem === "Blood Pressure & Kidneys") {
        prolongedUseImpacts.splice(i, 1);
      }
    }

    for (let i = 0; i < prolongedUseImpacts.length; i++) {
      const impact = prolongedUseImpacts[i];
      if (impact.severity !== "Low / Safe") {
        prolongedUseImpacts[i] = {
          ...impact,
          severity: "Low / Safe",
          shortTermEffect:
            "Naturally occurring sugars or energy-dense whole-food fats digest steadily in small servings without ultra-processed additives.",
          longTermImpact:
            "In a clean whole-food matrix (score >= 85 with no HFSS triggers), moderate portioning (20–30 g/day) supports balanced long-term metabolic and cardiovascular health without risk escalation (ICMR-NIN Guidelines).",
          safeConsumptionFrequency: "Low Risk — Watch Portion Size (20–30 g/day)",
        };
      }
    }
  }

  // Ensure every scanned product has at least a clean Low / Safe summary if no risks fired
  if (prolongedUseImpacts.length === 0) {
    prolongedUseImpacts.push({
      organSystem: "Metabolic & Blood Sugar",
      severity: "Low / Safe",
      triggeredBy: ["Low sugar/sodium profile & clean ingredient list"],
      shortTermEffect:
        "Gentle digestion and steady post-meal energy without sharp glucose or sodium spikes.",
      longTermImpact:
        "Supports balanced cardiometabolic health and gut comfort over 6–24+ months of regular dietary use (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: shouldDowngradeResidualImpacts
        ? "Low Risk — Watch Portion Size (20–30 g/day)"
        : "Suitable for Regular Intake",
    });
  }

  const hasAnyHighRisk = prolongedUseImpacts.some(
    (p) => p.severity === "High Risk"
  );
  const hasAnyModerateRisk = prolongedUseImpacts.some(
    (p) => p.severity === "Moderate Risk"
  );

  const recommendedConsumptionFrequency =
    hasAnyHighRisk || cleanlinessScore < VERDICT_MODERATE_MIN_SCORE
      ? "Occasional Treat Only (≤ 1–2x / week)"
      : hasAnyModerateRisk || cleanlinessScore < VERDICT_CLEAN_MIN_SCORE
        ? "Limit to Small Portions (2–3x / week)"
        : "Suitable for Regular Intake";

  const icmrNinDisclaimer =
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months in the context of overall diet and physical activity, not an occasional single serving.";

  const verdictLabel =
    cleanlinessScore >= VERDICT_CLEAN_MIN_SCORE
      ? "Clean Choice"
      : cleanlinessScore >= VERDICT_MODERATE_MIN_SCORE
        ? "Moderate Caution"
        : "Ultra-Processed / Avoid";

  return {
    cleanlinessScore,
    verdictLabel,
    isFrontOnlyEstimate: false,
    hasNoClaimsOrBackLabel: false,
    hasFrontClaims: effectiveHasFrontClaims,
    frontClaims: normalizedFrontClaims,
    hfssHexagonWarnings,
    matchedInsAdditives,
    directSugarsFound,
    hiddenSugarsFound,
    top3Alerts,
    classifiedIngredients,
    ruleAuditTrail,
    prolongedUseImpacts,
    recommendedConsumptionFrequency,
    icmrNinDisclaimer,
    indexedAdditiveCount: Object.keys(FSSAI_INS_DATABASE).length,
  };
}
