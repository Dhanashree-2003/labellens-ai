/**
 * Supported UI and audit report languages.
 */
export type Language = "English" | "Hindi" | "Marathi";

/**
 * Supported HTML `lang` attribute codes corresponding to `Language`.
 */
export type HtmlLangCode = "en" | "hi" | "mr";

/**
 * Supported clinical consumer health profiles for label evaluation.
 */
export type HealthProfile =
  | "General"
  | "Diabetic"
  | "Low Sodium"
  | "Gym / High Protein"
  | "Kids-Safe";

/**
 * Ingredient safety filter options in the dashboard UI.
 */
export type IngredientFilter = "All" | "Avoid" | "Caution" | "Safe";

/**
 * Additive risk classification tier under FSSAI / clinical guidance.
 */
export type AdditiveRiskTier = "high" | "moderate" | "low";

/**
 * FSSAI INS additive dictionary entry.
 */
export interface FssaiAdditiveEntry {
  code: string;
  name: string;
  category: string;
  riskTier: AdditiveRiskTier;
  kidsSafe: boolean;
  regulatoryNote: string;
  aliases: string[];
}

/**
 * Raw per-100g (or per-100ml) nutrition values extracted from the label.
 */
export interface RawNutritionPer100g {
  calories?: number | null;
  total_sugar_g: number | null;
  added_sugar_g?: number | null;
  saturated_fat_g: number | null;
  sodium_mg: number | null;
  trans_fat_g: number | null;
  protein_g: number | null;
  fiber_g: number | null;
}

/**
 * FSSAI / ICMR-NIN Red-Hexagon HFSS warning identifiers.
 */
export type HfssWarningType =
  | "HIGH IN TOTAL SUGAR"
  | "HIGH IN SATURATED FAT"
  | "HIGH IN SALT / SODIUM";

/**
 * Structured HFSS warning badge payload.
 */
export interface HfssHexagonWarning {
  type: HfssWarningType;
  measuredValue: string;
  thresholdValue: string;
  profileTriggered: string;
}

/**
 * INS additive matched in an ingredient list or decoded hint list.
 */
export interface MatchedInsAdditive {
  code: string;
  name: string;
  category: string;
  riskTier: AdditiveRiskTier;
  kidsSafe: boolean;
  regulatoryNote: string;
  matchedIn: string;
}

/**
 * Direct or hidden sugar detected in a parsed ingredient item.
 */
export interface DetectedSugarItem {
  ingredient: string;
  canonicalType: string;
  rank: number;
  isNested: boolean;
}

/**
 * High-priority alert for problematic ingredients appearing in the top 3 by weight.
 */
export interface Top3IngredientAlert {
  position: 1 | 2 | 3;
  ingredient: string;
  flagType: "direct_sugar" | "hidden_sugar" | "refined_flour" | "palm_oil";
  reason: string;
}

/**
 * Ingredient ranked by weight with inferred clinical roles.
 */
export interface ClassifiedIngredient {
  rank: number;
  ingredient: string;
  roles: string[];
  primaryRole: string;
}

/**
 * Category for each deterministic scoring rule audit row.
 */
export type ClinicalRuleCategory =
  | "baseline"
  | "hfss"
  | "ingredient"
  | "additive"
  | "nutrition_credit";

/**
 * Point-by-point deterministic score calculation entry.
 */
export interface ClinicalRuleAuditRow {
  rule: string;
  detail: string;
  pointsDelta: number;
  category: ClinicalRuleCategory;
}

/**
 * Organ systems evaluated for habitual prolonged consumption (6–24+ months).
 */
export type ProlongedOrganSystem =
  | "Metabolic & Blood Sugar"
  | "Heart & Cholesterol"
  | "Gut Microbiome & Digestion"
  | "Blood Pressure & Kidneys"
  | "Child Focus & Neuro-Behavior";

/**
 * Risk severity rating for prolonged consumption impact projections.
 */
export type ProlongedImpactSeverity = "High Risk" | "Moderate Risk" | "Low / Safe";

/**
 * Projected short-term and prolonged health impact for an organ system.
 */
export interface ProlongedUseImpact {
  organSystem: ProlongedOrganSystem;
  severity: ProlongedImpactSeverity;
  triggeredBy: string[];
  shortTermEffect: string;
  longTermImpact: string;
  safeConsumptionFrequency: string;
}

/**
 * Input parameters for the deterministic clinical rule evaluator.
 */
export interface EvaluateClinicalRulesParams {
  nutritionPer100g: RawNutritionPer100g;
  rawIngredients: string[];
  decodedInsHintCodes?: string[];
  activeProfiles: HealthProfile[];
  frontClaims?: string[];
  hasFrontClaims?: boolean;
}

/**
 * Full deterministic output returned by `evaluateClinicalRules`.
 */
export interface ClinicalEvaluationResult {
  cleanlinessScore: number | null;
  verdictLabel: string;
  isFrontOnlyEstimate: boolean;
  hasNoClaimsOrBackLabel: boolean;
  hasFrontClaims: boolean;
  frontClaims: string[];
  frontOnlyMessage?: string;
  hfssHexagonWarnings: HfssHexagonWarning[];
  matchedInsAdditives: MatchedInsAdditive[];
  directSugarsFound: DetectedSugarItem[];
  hiddenSugarsFound: DetectedSugarItem[];
  top3Alerts: Top3IngredientAlert[];
  classifiedIngredients: ClassifiedIngredient[];
  ruleAuditTrail: ClinicalRuleAuditRow[];
  prolongedUseImpacts: ProlongedUseImpact[];
  recommendedConsumptionFrequency: string;
  icmrNinDisclaimer: string;
  indexedAdditiveCount: number;
}

/**
 * Front-of-pack claim verification statuses.
 */
export type ClaimAuditStatus =
  | "Verified"
  | "Unverified"
  | "Misleading"
  | "Deceptive"
  | "None";

/**
 * Claim audit section returned in label analysis responses.
 */
export interface ClaimAudit {
  status: string;
  translatedClaim?: string;
  explanation: string;
}

/**
 * AI-decoded INS code entry.
 */
export interface DecodedInsCode {
  code: string;
  plainName: string;
  risk: string;
}

/**
 * Summary nutrition strings displayed in the 4-card telemetry strip.
 */
export interface NutritionHighlights {
  calories: string;
  sugar: string;
  sodium: string;
  fat: string;
}

/**
 * Ingredient safety rating classification.
 */
export type IngredientRating = "Safe" | "Caution" | "Avoid";

/**
 * Single evaluated ingredient item displayed in the breakdown list.
 */
export interface IngredientItem {
  name: string;
  rating: string;
  reason: string;
}

/**
 * Suggested healthier household alternative.
 */
export interface HealthierSwap {
  name: string;
  whyBetter: string;
}

/**
 * Parsed JSON payload returned by the Gemini multimodal analysis call.
 */
export interface GeminiRawAnalysisPayload {
  productName?: string;
  cleanlinessScore?: number | null;
  verdict?: string;
  claimAudit?: ClaimAudit;
  hiddenSugarCount?: number;
  decodedInsCodes?: Array<{ code?: string; plainName?: string; risk?: string }>;
  nutritionHighlights?: Partial<NutritionHighlights>;
  rawNutritionPer100g?: Record<string, unknown>;
  rawIngredients?: unknown;
  frontClaims?: unknown;
  hasFrontClaims?: unknown;
  allergens?: unknown;
  ingredients?: Array<{ name?: string; rating?: string; reason?: string }>;
  healthierSwaps?: HealthierSwap[];
  [key: string]: unknown;
}

/**
 * Complete API response consumed by `LabelLensDashboard`.
 */
export interface AnalysisResult {
  productName: string;
  cleanlinessScore: number | null;
  verdictLabel?: string;
  isFrontOnlyEstimate?: boolean;
  hasNoClaimsOrBackLabel?: boolean;
  hasFrontClaims?: boolean;
  frontClaims?: string[];
  frontOnlyMessage?: string;
  verdict: string;
  claimAudit: ClaimAudit;
  hiddenSugarCount: number;
  decodedInsCodes: DecodedInsCode[];
  nutritionHighlights: NutritionHighlights;
  allergens: string[];
  ingredients: IngredientItem[];
  healthierSwaps: HealthierSwap[];
  hfssHexagonWarnings?: HfssHexagonWarning[];
  matchedInsAdditives?: MatchedInsAdditive[];
  directSugarsFound?: DetectedSugarItem[];
  hiddenSugarsFound?: DetectedSugarItem[];
  top3Alerts?: Top3IngredientAlert[];
  classifiedIngredients?: ClassifiedIngredient[];
  ruleAuditTrail?: ClinicalRuleAuditRow[];
  prolongedUseImpacts?: ProlongedUseImpact[];
  recommendedConsumptionFrequency?: string;
  icmrNinDisclaimer?: string;
  indexedAdditiveCount?: number;
}

/**
 * Persisted local user record stored on disk or in signed fallback cookies.
 */
export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  passwordHash?: string;
  authProvider?: "local";
  createdAt: string;
}

/**
 * Authenticated user identity exposed to client components and API handlers.
 */
export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
}

/**
 * Signed session JWT-style HMAC payload.
 */
export interface SessionPayload extends SessionUser {
  iat: number;
  exp: number;
}

/**
 * Input parameters for creating a local user account.
 */
export interface CreateUserParams {
  fullName: string;
  email: string;
  password: string;
}

/**
 * Outcome of `createUser`, including validation error metadata on failure.
 */
export interface CreateUserResult {
  user?: SessionUser;
  storedUser?: StoredUser;
  error?: string;
  status?: number;
}

/**
 * Sliding-window rate limit check result.
 */
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Parsed Gemini 429 rate-limit metadata.
 */
export interface RateLimitInfo {
  isRateLimited: boolean;
  retryAfterSeconds?: number;
}

/**
 * Consistent JSON error payload returned by API routes.
 */
export interface ApiErrorPayload {
  error: string;
  code?: "RATE_LIMITED" | "UNAVAILABLE";
  retryAfterSeconds?: number;
}

/**
 * Complete localized UI dictionary structure for `English`, `Hindi`, and `Marathi`.
 */
export interface UiTextDictionary {
  meta: {
    title: string;
    description: string;
  };
  header: {
    subtitle: string;
    statusPill: string;
    languageLabel: string;
    uploadLanguageLabel: string;
    resultsLanguageLabel: string;
    logoutButton: string;
    loggingOut: string;
  };
  hero: {
    title: string;
    subtitleLine1: string;
    subtitleLine2: string;
  };
  profiles: {
    heading: string;
    activeLabel: string;
    badgePrefix: string;
    labels: Record<HealthProfile, string>;
  };
  claimInput: {
    toggleButton: string;
    frontPhotoLabel: string;
    compressing: string;
    frontPackReady: string;
    autoExtractHint: string;
    remove: string;
    uploadFrontImage: string;
    takeLiveFrontPhoto: string;
    frontPreviewAlt: string;
  };
  uploadZone: {
    optimizingTitle: string;
    optimizingSubtitle: string;
    readyBadge: string;
    compressedJpeg: (size: string) => string;
    readabilityHint: string;
    removeRetake: string;
    uploadedPreviewAlt: string;
    dropActiveTitle: string;
    dropIdleTitle: string;
    dropSubtitle: string;
    uploadButton: string;
    cameraButton: string;
  };
  analyze: {
    loading: string;
    idle: string;
    steps: readonly [string, string, string];
  };
  errors: {
    canvasUnavailable: string;
    compressFailed: string;
    processImageFailed: string;
    invalidImageFile: string;
    invalidFrontImage: string;
    frontProcessFailed: string;
    invalidBackImage: string;
    backProcessFailed: string;
    noLabelSelected: string;
    analysisFailed: string;
    genericAnalysisError: string;
    rateLimited: (seconds?: number) => string;
    serviceUnavailableRetrying: string;
    serviceUnavailable: string;
    retryNow: string;
    retryIn: (seconds: number) => string;
  };
  results: {
    sectionAriaLabel: string;
    reAuditingBanner: (langLabel: string) => string;
    cleanlinessScoreLabel: string;
    scoreThemes: {
      clean: string;
      moderate: string;
      avoid: string;
    };
    claimAudit: {
      heading: string;
      verified: string;
      unverified: string;
      deceptive: string;
      misleading: string;
      auditedClaim: (claim: string) => string;
      autoExtracted: string;
    };
    nutrition: {
      calories: string;
      sugar: string;
      sodium: string;
      totalFat: string;
      notListed: string;
      withinLimit: string;
      exceedsHfss: string;
    };
    hiddenSugar: {
      heading: string;
      aliasCount: (count: number) => string;
      detected: (count: number) => string;
      noneDetected: string;
    };
    allergens: {
      heading: string;
      noneFlagged: string;
    };
    insCodes: {
      heading: string;
      foundCount: (count: number) => string;
      noneFound: string;
    };
    ingredients: {
      heading: string;
      subtitle: (profilesText: string) => string;
      filterAriaLabel: string;
      filters: Record<IngredientFilter, string>;
      ratings: {
        avoid: string;
        caution: string;
        safe: string;
      };
      noMatches: (filterLabel: string) => string;
    };
    swaps: {
      heading: string;
      subtitle: string;
      swapNumber: (num: number) => string;
    };
    clinicalEngine: {
      hfssStripLabel: string;
      cardHeading: string;
      verifiedBadge: string;
      indexedBadge: (count: number) => string;
      matchedAdditivesHeading: string;
      noAdditivesMatched: string;
      kidsSafeYes: string;
      kidsSafeNo: string;
      riskHigh: string;
      riskModerate: string;
      riskLow: string;
      allSugarsHeading: string;
      directSugarBadge: (ingredient: string, rank: number) => string;
      hiddenSugarBadge: (ingredient: string, rank: number) => string;
      noSugarsOrSyrups: string;
      top3Heading: string;
      noTop3Flags: string;
      classifiedIngredientsHeading: string;
      positionPrefix: (pos: number) => string;
      auditTrailHeading: string;
      auditColRule: string;
      auditColDetail: string;
      auditColPoints: string;
      finalScoreLabel: string;
    };
    prolongedUse: {
      heading: string;
      subtitle: string;
      frequencyLabel: string;
      triggeredByLabel: string;
      immediateEffectLabel: string;
      longTermImpactLabel: string;
      severityLabels: {
        high: string;
        moderate: string;
        low: string;
      };
      organSystemLabels: {
        "Metabolic & Blood Sugar": string;
        "Heart & Cholesterol": string;
        "Gut Microbiome & Digestion": string;
        "Blood Pressure & Kidneys": string;
        "Child Focus & Neuro-Behavior": string;
      };
    };
    frontOnly: {
      naScore: string;
      unverifiedLabel: string;
      badge: string;
      insufficientDataLabel: string;
      claimsFoundCallout: string;
      noClaimsCallout: string;
      nutrientNotDetected: string;
      unlockEmptyState: string;
      hiddenSugarMissingLabel: string;
      ingredientsMissingLabel: string;
    };
  };
}
