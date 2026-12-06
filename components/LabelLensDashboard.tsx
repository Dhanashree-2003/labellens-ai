"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { SessionUser } from "@/lib/auth";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  Baby,
  Camera,
  Candy,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Droplets,
  Dumbbell,
  Flame,
  FlaskConical,
  HeartPulse,
  HelpCircle,
  Languages,
  Leaf,
  Loader2,
  LogOut,
  RotateCcw,
  ScanLine,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Upload,
  User,
  Utensils,
} from "lucide-react";
import {
  formatLocalizedInsCode,
  formatOfficialInsCode,
  getLanguageNativeLabel,
  LANGUAGE_HTML_LANG,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
  UI_TEXT,
  type HealthProfile,
  type IngredientFilter,
  type Language,
  type UiTextDictionary,
} from "@/lib/i18n";
import type {
  ClassifiedIngredient,
  ClinicalRuleAuditRow,
  DetectedSugarItem,
  HfssHexagonWarning,
  MatchedInsAdditive,
  ProlongedUseImpact,
  Top3IngredientAlert,
} from "@/lib/fssaiClinicalEngine";

interface ClaimAudit {
  status: string;
  translatedClaim?: string;
  explanation: string;
}

interface DecodedInsCode {
  code: string;
  plainName: string;
  risk: string;
}

interface NutritionHighlights {
  calories: string;
  sugar: string;
  sodium: string;
  fat: string;
}

interface IngredientItem {
  name: string;
  rating: string;
  reason: string;
}

interface HealthierSwap {
  name: string;
  whyBetter: string;
}

interface AnalysisResult {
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

const LANGUAGE_STORAGE_KEY = "labellens-language";
const LANGUAGE_EVENT = "labellens-language-change";

const HEALTH_PROFILES: HealthProfile[] = [
  "General",
  "Diabetic",
  "Low Sodium",
  "Gym / High Protein",
  "Kids-Safe",
];

const HEALTH_PROFILE_STYLES: Record<
  HealthProfile,
  {
    icon: React.ComponentType<{ className?: string }>;
    activeClass: string;
    idleIconClass: string;
  }
> = {
  General: {
    icon: Shield,
    activeClass:
      "border-emerald-600 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-500/20",
    idleIconClass: "text-emerald-600",
  },
  Diabetic: {
    icon: HeartPulse,
    activeClass:
      "border-rose-600 bg-gradient-to-r from-rose-600 to-pink-600 text-white shadow-md shadow-rose-500/20",
    idleIconClass: "text-rose-500",
  },
  "Low Sodium": {
    icon: Droplets,
    activeClass:
      "border-sky-600 bg-gradient-to-r from-sky-600 to-cyan-600 text-white shadow-md shadow-sky-500/20",
    idleIconClass: "text-sky-500",
  },
  "Gym / High Protein": {
    icon: Dumbbell,
    activeClass:
      "border-violet-600 bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-500/20",
    idleIconClass: "text-violet-500",
  },
  "Kids-Safe": {
    icon: Baby,
    activeClass:
      "border-amber-500 bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/20",
    idleIconClass: "text-amber-500",
  },
};

const INGREDIENT_FILTERS: IngredientFilter[] = [
  "All",
  "Avoid",
  "Caution",
  "Safe",
];

function getClientLanguageSnapshot(): Language {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved) {
      return normalizeLanguage(saved);
    }
    const browserLang = window.navigator.language.toLowerCase();
    if (browserLang.startsWith("hi")) return "Hindi";
    if (browserLang.startsWith("mr")) return "Marathi";
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return "English";
}

function getServerLanguageSnapshot(): Language {
  return "English";
}

function subscribeToLanguage(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LANGUAGE_STORAGE_KEY) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(LANGUAGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(LANGUAGE_EVENT, callback);
  };
}

function compressImageToJpeg(
  file: File,
  errors: UiTextDictionary["errors"],
  maxWidth = 1400,
  quality = 0.82
): Promise<File> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    const MAX_VERCEL_SAFE_IMAGE_BYTES = 1_800_000;

    img.onload = () => {
      try {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const targetWidth = Math.max(1, Math.round(img.width * scale));
        const targetHeight = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error(errors.canvasUnavailable));
          return;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        const baseName = file.name.replace(/\.[^/.]+$/, "") || "label";

        const encodeWithQuality = (q: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                URL.revokeObjectURL(objectUrl);
                reject(new Error(errors.compressFailed));
                return;
              }
              // Keep high-res phone photos safely under Vercel's 4.5 MB serverless payload limit
              if (
                (file.size > 1_200_000 || blob.size > MAX_VERCEL_SAFE_IMAGE_BYTES) &&
                blob.size > MAX_VERCEL_SAFE_IMAGE_BYTES &&
                q > 0.62
              ) {
                encodeWithQuality(Number((q - 0.1).toFixed(2)));
                return;
              }
              URL.revokeObjectURL(objectUrl);
              resolve(
                new File([blob], `${baseName}.jpg`, {
                  type: "image/jpeg",
                  lastModified: Date.now(),
                })
              );
            },
            "image/jpeg",
            q
          );
        };

        encodeWithQuality(quality);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(
          err instanceof Error ? err : new Error(errors.processImageFailed)
        );
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(errors.invalidImageFile));
    };

    img.src = objectUrl;
  });
}

function getScoreTheme(
  score: number,
  labels: UiTextDictionary["results"]["scoreThemes"]
) {
  if (score >= 70) {
    return {
      label: labels.clean,
      ringStroke: "stroke-[#10b981]",
      ringGlow: "shadow-[0_0_32px_rgba(16,185,129,0.22)]",
      barBg: "bg-gradient-to-r from-emerald-500 to-teal-500",
      text: "text-emerald-700",
      badgeBg: "bg-emerald-50 border-emerald-200 text-emerald-800",
      softBg: "bg-emerald-50/70",
    };
  }
  if (score >= 40) {
    return {
      label: labels.moderate,
      ringStroke: "stroke-[#f59e0b]",
      ringGlow: "shadow-[0_0_32px_rgba(245,158,11,0.22)]",
      barBg: "bg-gradient-to-r from-amber-500 to-orange-400",
      text: "text-amber-700",
      badgeBg: "bg-amber-50 border-amber-200 text-amber-800",
      softBg: "bg-amber-50/70",
    };
  }
  return {
    label: labels.avoid,
    ringStroke: "stroke-[#ef4444]",
    ringGlow: "shadow-[0_0_32px_rgba(239,68,68,0.22)]",
    barBg: "bg-gradient-to-r from-rose-500 to-red-500",
    text: "text-rose-700",
    badgeBg: "bg-rose-50 border-rose-200 text-rose-800",
    softBg: "bg-rose-50/70",
  };
}

function getClaimTheme(
  status: string,
  labels: UiTextDictionary["results"]["claimAudit"]
) {
  const normalized = status.trim().toLowerCase();
  if (normalized === "verified") {
    return {
      container: "bg-emerald-50 border-emerald-200 text-emerald-950",
      badge: "bg-emerald-600 text-white",
      icon: ShieldCheck,
      iconColor: "text-emerald-600",
      label: labels.verified,
    };
  }
  if (normalized === "deceptive") {
    return {
      container: "bg-rose-50 border-rose-200 text-rose-950",
      badge: "bg-rose-600 text-white",
      icon: ShieldAlert,
      iconColor: "text-rose-600",
      label: labels.deceptive,
    };
  }
  if (normalized === "unverified") {
    return {
      container: "bg-slate-100 border-slate-300 text-slate-900",
      badge: "bg-slate-700 text-white",
      icon: HelpCircle,
      iconColor: "text-slate-600",
      label: labels.unverified,
    };
  }
  return {
    container: "bg-amber-50 border-amber-200 text-amber-950",
    badge: "bg-amber-600 text-white",
    icon: AlertTriangle,
    iconColor: "text-amber-600",
    label: labels.misleading,
  };
}

function getRatingStyle(
  rating: string,
  labels: UiTextDictionary["results"]["ingredients"]["ratings"]
) {
  const normalized = rating.trim().toLowerCase();
  if (normalized === "avoid") {
    return {
      badge: "bg-rose-100 text-rose-800 border-rose-200",
      dot: "bg-rose-500",
      cardBorder: "border-l-rose-500",
      label: labels.avoid,
    };
  }
  if (normalized === "caution") {
    return {
      badge: "bg-amber-100 text-amber-800 border-amber-200",
      dot: "bg-amber-500",
      cardBorder: "border-l-amber-500",
      label: labels.caution,
    };
  }
  return {
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-500",
    cardBorder: "border-l-emerald-500",
    label: labels.safe,
  };
}

function formatNutritionValue(value: string, notListedLabel: string): string {
  if (!value || value.trim().toLowerCase() === "not listed") {
    return notListedLabel;
  }
  return value;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

interface LanguageSelectorBarProps {
  activeLanguage: Language;
  label?: string;
  onSelect: (nextLang: Language) => void;
  compact?: boolean;
}

function LanguageSelectorBar({
  activeLanguage,
  label,
  onSelect,
  compact = false,
}: LanguageSelectorBarProps) {
  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full border border-slate-200/80 bg-slate-100/90 p-1 backdrop-blur-sm ${
        compact ? "" : "shadow-xs"
      }`}
      role="group"
      aria-label={label ?? "Language"}
    >
      <Languages
        className="ml-2 mr-1 hidden h-3.5 w-3.5 shrink-0 text-emerald-700 sm:inline"
        aria-hidden="true"
      />
      {label && !compact && (
        <span className="mr-1 hidden text-xs font-medium text-slate-600 sm:inline">
          {label}:
        </span>
      )}
      {SUPPORTED_LANGUAGES.map((langOption) => {
        const isActive = activeLanguage === langOption.code;
        return (
          <button
            key={langOption.code}
            type="button"
            lang={langOption.htmlLang}
            aria-pressed={isActive}
            onClick={() => onSelect(langOption.code)}
            className={`min-h-[44px] md:min-h-[36px] rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-[0.97] whitespace-nowrap ${
              isActive
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm ring-1 ring-emerald-500/30"
                : "text-slate-600 hover:bg-white/90 hover:text-slate-900"
            }`}
          >
            {langOption.nativeLabel}
          </button>
        );
      })}
    </div>
  );
}

export default function LabelLensDashboard({
  initialUser,
}: {
  initialUser: SessionUser;
}) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getClientLanguageSnapshot,
    getServerLanguageSnapshot
  );
  const t = UI_TEXT[language];

  const [selectedProfiles, setSelectedProfiles] = useState<HealthProfile[]>([
    "General",
  ]);
  const [showClaimInput, setShowClaimInput] = useState(false);
  const [frontImageFile, setFrontImageFile] = useState<File | null>(null);
  const [frontPreviewUrl, setFrontPreviewUrl] = useState<string | null>(null);
  const [frontFileName, setFrontFileName] = useState<string>("");
  const [isFrontCompressing, setIsFrontCompressing] = useState(false);

  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStepIndex, setAnalysisStepIndex] = useState(0);
  const [ringAnimated, setRingAnimated] = useState(false);
  const [isReAuditingLanguage, setIsReAuditingLanguage] = useState(false);
  const [busyStatusMsg, setBusyStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [isRateLimitError, setIsRateLimitError] = useState(false);

  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [analyzedProfiles, setAnalyzedProfiles] = useState<HealthProfile[]>([
    "General",
  ]);
  const [analyzedUsedFrontPhoto, setAnalyzedUsedFrontPhoto] = useState(false);

  const [ingredientFilter, setIngredientFilter] =
    useState<IngredientFilter>("All");
  const currentUser = initialUser;
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const dragCounterRef = useRef(0);
  const resultsRef = useRef<HTMLElement | null>(null);
  const analyzeAbortRef = useRef<AbortController | null>(null);
  const analysisCacheRef = useRef<Map<string, AnalysisResult>>(new Map());
  const prevLanguageRef = useRef<Language>(language);
  const onLanguageChangeEffectRef = useRef<(nextLang: Language) => void>(
    () => {}
  );

  // Sync document <html lang> and <title> on language change
  useEffect(() => {
    document.documentElement.lang = LANGUAGE_HTML_LANG[language];
    document.title = UI_TEXT[language].meta.title;
  }, [language]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (frontPreviewUrl) {
        URL.revokeObjectURL(frontPreviewUrl);
      }
    };
  }, [frontPreviewUrl]);

  useEffect(() => {
    return () => {
      analyzeAbortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (retryCountdown <= 0) return;
    const timer = window.setInterval(() => {
      setRetryCountdown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryCountdown]);

  useEffect(() => {
    if (!isAnalyzing) return;
    const interval = window.setInterval(() => {
      setAnalysisStepIndex((prev) => (prev + 1) % 3);
    }, 1800);
    return () => window.clearInterval(interval);
  }, [isAnalyzing]);

  useEffect(() => {
    if (!result || ringAnimated) return;
    const timer = window.setTimeout(() => {
      setRingAnimated(true);
    }, 50);
    return () => window.clearTimeout(timer);
  }, [result, ringAnimated]);

  const buildCacheKey = (
    backFile: File,
    frontFile: File | null,
    profiles: HealthProfile[],
    targetLanguage: Language
  ) =>
    [
      `${backFile.name}:${backFile.size}:${backFile.lastModified}`,
      frontFile
        ? `${frontFile.name}:${frontFile.size}:${frontFile.lastModified}`
        : "no-front",
      [...profiles].sort().join(","),
      targetLanguage,
    ].join("|");

  const runAnalysis = async (
    targetLanguage: Language,
    options: {
      scrollToResults: boolean;
      isLanguageSwitch?: boolean;
    }
  ) => {
    const targetErrors = UI_TEXT[targetLanguage].errors;
    if (!compressedFile) {
      setErrorMsg(targetErrors.noLabelSelected);
      return;
    }

    const profilesSnapshot = [...selectedProfiles];
    const usedFrontPhoto = Boolean(frontImageFile);
    const cacheKey = buildCacheKey(
      compressedFile,
      frontImageFile,
      profilesSnapshot,
      targetLanguage
    );

    const applyAnalysisResult = (parsed: AnalysisResult) => {
      setRingAnimated(false);
      setResult(parsed);
      setAnalyzedProfiles(profilesSnapshot);
      setAnalyzedUsedFrontPhoto(usedFrontPhoto);
      setIngredientFilter("All");
    };

    const cachedResult = analysisCacheRef.current.get(cacheKey);
    if (cachedResult) {
      analyzeAbortRef.current?.abort();
      setBusyStatusMsg(null);
      setErrorMsg(null);
      setIsRateLimitError(false);
      setRetryCountdown(0);
      setIsAnalyzing(false);
      setIsReAuditingLanguage(false);
      applyAnalysisResult(cachedResult);
      if (options.scrollToResults) {
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 60);
      }
      return;
    }

    analyzeAbortRef.current?.abort();
    const controller = new AbortController();
    analyzeAbortRef.current = controller;

    setBusyStatusMsg(null);
    setErrorMsg(null);
    setIsRateLimitError(false);
    setRetryCountdown(0);
    setAnalysisStepIndex(0);
    setIsAnalyzing(true);
    setIsReAuditingLanguage(Boolean(options.isLanguageSwitch));

    const buildFormData = () => {
      const formData = new FormData();
      formData.append("image", compressedFile);
      if (frontImageFile) {
        formData.append("frontImage", frontImageFile);
      }
      formData.append("persona", profilesSnapshot.join(", "));
      formData.append("language", targetLanguage);
      return formData;
    };

    const waitWithAbort = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        if (controller.signal.aborted) {
          reject(new DOMException("Aborted", "AbortError"));
          return;
        }
        const onAbort = () => {
          window.clearTimeout(timer);
          reject(new DOMException("Aborted", "AbortError"));
        };
        const timer = window.setTimeout(() => {
          controller.signal.removeEventListener("abort", onAbort);
          resolve();
        }, ms);
        controller.signal.addEventListener("abort", onAbort, { once: true });
      });

    const formatClientErrorMessage = (raw: string, fallback: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return fallback;
      if (trimmed.startsWith("{")) {
        try {
          const parsed = JSON.parse(trimmed) as {
            error?: { message?: unknown };
            message?: unknown;
          };
          if (
            typeof parsed?.error?.message === "string" &&
            parsed.error.message.trim()
          ) {
            return parsed.error.message.trim();
          }
          if (typeof parsed?.message === "string" && parsed.message.trim()) {
            return parsed.message.trim();
          }
        } catch {
          // Fall through to trimmed raw string
        }
      }
      return trimmed;
    };

    try {
      let data: Record<string, unknown> | null = null;
      const maxClientAttempts = 2;

      for (let attempt = 0; attempt < maxClientAttempts; attempt++) {
        const response = await fetch("/api/analyze", {
          method: "POST",
          body: buildFormData(),
          signal: controller.signal,
        });

        try {
          data = (await response.json()) as Record<string, unknown>;
        } catch {
          data = null;
        }

        if (response.ok && data) {
          break;
        }

        if (response.status === 401) {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = "/login";
          return;
        }

        const rawServerError =
          typeof data?.error === "string" ? data.error.trim() : "";
        const isUnavailable =
          response.status === 503 ||
          data?.code === "UNAVAILABLE" ||
          /UNAVAILABLE|"code"\s*:\s*503/i.test(rawServerError);

        if (isUnavailable) {
          if (attempt === 0) {
            setBusyStatusMsg(targetErrors.serviceUnavailableRetrying);
            await waitWithAbort(1200);
            continue;
          }
          throw new Error(targetErrors.serviceUnavailable);
        }

        if (response.status === 429 || data?.code === "RATE_LIMITED") {
          const waitSec =
            typeof data?.retryAfterSeconds === "number" &&
            data.retryAfterSeconds > 0
              ? Math.ceil(data.retryAfterSeconds)
              : 40;
          setIsRateLimitError(true);
          setRetryCountdown(waitSec);
          throw new Error(
            formatClientErrorMessage(
              rawServerError,
              targetErrors.rateLimited(waitSec)
            )
          );
        }

        throw new Error(
          formatClientErrorMessage(rawServerError, targetErrors.analysisFailed)
        );
      }

      if (controller.signal.aborted) return;

      const parsed = data as unknown as AnalysisResult;
      analysisCacheRef.current.set(cacheKey, parsed);
      setBusyStatusMsg(null);
      applyAnalysisResult(parsed);

      if (options.scrollToResults) {
        setTimeout(() => {
          resultsRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 60);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setBusyStatusMsg(null);
      const rawMessage = err instanceof Error ? err.message : "";
      setErrorMsg(
        formatClientErrorMessage(rawMessage, targetErrors.genericAnalysisError)
      );
    } finally {
      if (analyzeAbortRef.current === controller) {
        setBusyStatusMsg(null);
        setIsAnalyzing(false);
        setIsReAuditingLanguage(false);
      }
    }
  };

  useEffect(() => {
    onLanguageChangeEffectRef.current = (nextLang: Language) => {
      if (result && compressedFile) {
        void runAnalysis(nextLang, {
          scrollToResults: false,
          isLanguageSwitch: true,
        });
      }
    };
  });

  useEffect(() => {
    if (prevLanguageRef.current === language) return;
    prevLanguageRef.current = language;
    onLanguageChangeEffectRef.current(language);
  }, [language]);

  const handleLanguageChange = (newLang: Language) => {
    if (newLang === language) return;

    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, newLang);
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new Event(LANGUAGE_EVENT));
    setErrorMsg(null);
    setIsRateLimitError(false);
    setRetryCountdown(0);
  };

  const handleFrontImageUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrorMsg(t.errors.invalidFrontImage);
      return;
    }

    setErrorMsg(null);
    setIsFrontCompressing(true);

    try {
      const optimized = await compressImageToJpeg(file, t.errors, 1400, 0.82);
      if (frontPreviewUrl) {
        URL.revokeObjectURL(frontPreviewUrl);
      }
      setFrontFileName(file.name);
      setFrontImageFile(optimized);
      setFrontPreviewUrl(URL.createObjectURL(optimized));
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.errors.frontProcessFailed
      );
    } finally {
      setIsFrontCompressing(false);
    }
  };

  const clearFrontImage = () => {
    if (frontPreviewUrl) {
      URL.revokeObjectURL(frontPreviewUrl);
    }
    setFrontImageFile(null);
    setFrontPreviewUrl(null);
    setFrontFileName("");
  };

  const handleToggleProfile = (profile: HealthProfile) => {
    if (profile === "General") {
      setSelectedProfiles(["General"]);
      return;
    }

    setSelectedProfiles((prev) => {
      const withoutGeneral = prev.filter((item) => item !== "General");
      if (withoutGeneral.includes(profile)) {
        const next = withoutGeneral.filter((item) => item !== profile);
        return next.length === 0 ? ["General"] : next;
      }
      return [...withoutGeneral, profile];
    });
  };

  const handleImageSelection = async (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    setIsRateLimitError(false);
    setRetryCountdown(0);

    if (!file.type.startsWith("image/")) {
      setErrorMsg(t.errors.invalidBackImage);
      return;
    }

    setIsCompressing(true);
    try {
      const optimized = await compressImageToJpeg(file, t.errors, 1400, 0.82);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      const nextUrl = URL.createObjectURL(optimized);
      setCompressedFile(optimized);
      setPreviewUrl(nextUrl);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : t.errors.backProcessFailed
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleClearImage = () => {
    analyzeAbortRef.current?.abort();
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setCompressedFile(null);
    setPreviewUrl(null);
    setErrorMsg(null);
    setIsRateLimitError(false);
    setRetryCountdown(0);
    if (uploadInputRef.current) uploadInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = Math.max(0, dragCounterRef.current - 1);
    if (dragCounterRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounterRef.current = 0;
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0];
    void handleImageSelection(droppedFile);
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      // Full browser reload clears client Router Cache and session state
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/login";
    }
  };

  const handleAnalyze = () => {
    void runAnalysis(language, { scrollToResults: true });
  };

  const isFrontOnlyEstimate = Boolean(
    result && (result.isFrontOnlyEstimate || result.cleanlinessScore === null)
  );
  const clampedScore =
    result &&
    typeof result.cleanlinessScore === "number" &&
    Number.isFinite(result.cleanlinessScore)
      ? Math.max(0, Math.min(100, Math.round(result.cleanlinessScore)))
      : 0;
  const scoreTheme = getScoreTheme(clampedScore, t.results.scoreThemes);
  const ringRadius = 46;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = isFrontOnlyEstimate
    ? 0
    : ringAnimated
      ? ringCircumference - (clampedScore / 100) * ringCircumference
      : ringCircumference;

  const hfssWarnings = result?.hfssHexagonWarnings ?? [];
  const sugarExceeded = hfssWarnings.some(
    (w) => w.type === "HIGH IN TOTAL SUGAR"
  );
  const sodiumExceeded = hfssWarnings.some(
    (w) => w.type === "HIGH IN SALT / SODIUM"
  );
  const fatExceeded =
    hfssWarnings.some((w) => w.type === "HIGH IN SATURATED FAT") ||
    Boolean(
      result?.ruleAuditTrail?.some(
        (r) =>
          r.rule.toLowerCase().includes("trans fat") && r.pointsDelta < 0
      )
    );
  const caloriesListed = Boolean(
    result &&
      !isFrontOnlyEstimate &&
      result.nutritionHighlights.calories &&
      result.nutritionHighlights.calories.trim().toLowerCase() !== "not listed"
  );
  const sugarListed = Boolean(
    result &&
      !isFrontOnlyEstimate &&
      result.nutritionHighlights.sugar &&
      result.nutritionHighlights.sugar.trim().toLowerCase() !== "not listed"
  );
  const sodiumListed = Boolean(
    result &&
      !isFrontOnlyEstimate &&
      result.nutritionHighlights.sodium &&
      result.nutritionHighlights.sodium.trim().toLowerCase() !== "not listed"
  );
  const fatListed = Boolean(
    result &&
      !isFrontOnlyEstimate &&
      result.nutritionHighlights.fat &&
      result.nutritionHighlights.fat.trim().toLowerCase() !== "not listed"
  );

  const shouldShowClaimBanner = Boolean(
    result &&
      (analyzedUsedFrontPhoto || result.hasFrontClaims) &&
      result.claimAudit &&
      result.claimAudit.status.trim().toLowerCase() !== "none"
  );

  const ingredientCounts = result
    ? {
        All: result.ingredients.length,
        Avoid: result.ingredients.filter(
          (item) => item.rating.trim().toLowerCase() === "avoid"
        ).length,
        Caution: result.ingredients.filter(
          (item) => item.rating.trim().toLowerCase() === "caution"
        ).length,
        Safe: result.ingredients.filter(
          (item) => item.rating.trim().toLowerCase() === "safe"
        ).length,
      }
    : { All: 0, Avoid: 0, Caution: 0, Safe: 0 };

  const filteredIngredients = result
    ? result.ingredients.filter((item) => {
        if (ingredientFilter === "All") return true;
        return (
          item.rating.trim().toLowerCase() === ingredientFilter.toLowerCase()
        );
      })
    : [];

  const localizedSelectedProfiles = selectedProfiles
    .map((profile) => t.profiles.labels[profile])
    .join(", ");
  const localizedAnalyzedProfiles = analyzedProfiles
    .map((profile) => t.profiles.labels[profile])
    .join(", ");

  const firstName = currentUser?.fullName.trim().split(/\s+/)[0] ?? "";
  const showStickyMobileAnalyze = Boolean(
    compressedFile && !isCompressing && !isFrontCompressing
  );

  return (
    <div className="relative min-h-screen ambient-mesh-bg text-slate-900 font-sans">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 clinical-dot-grid"
      />

      {/* Floating Glass Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2.5 sm:px-6 md:flex-row md:items-center md:justify-between md:py-3">
          <div className="flex w-full items-center justify-between gap-2 md:w-auto">
            <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-teal-700 text-white ring-1 ring-inset ring-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_6px_16px_-4px_rgba(16,185,129,0.4)]">
                <ScanLine className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-display truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                    LabelLens{" "}
                    <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                      AI
                    </span>
                  </span>
                  <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50/90 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 xl:inline-flex">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                    {t.header.statusPill}
                  </span>
                </div>
                <p className="hidden truncate text-xs text-slate-500 lg:block">
                  {t.header.subtitle}
                </p>
              </div>
            </div>

            {currentUser && (
              <div className="flex shrink-0 items-center gap-1.5 md:hidden">
                <span
                  title={currentUser.email}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-2 py-1 text-xs font-semibold text-emerald-900 shadow-xs"
                >
                  <User
                    className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span className="max-w-[56px] truncate sm:max-w-[84px]">
                    {firstName}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  aria-label={
                    isLoggingOut ? t.header.loggingOut : t.header.logoutButton
                  }
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-slate-200/90 bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-xs transition-all duration-200 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.98] disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span className="whitespace-nowrap">
                    {isLoggingOut
                      ? t.header.loggingOut
                      : t.header.logoutButton}
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="flex w-full items-center justify-between gap-2 md:w-auto md:justify-end">
            <div className="flex w-full justify-center md:w-auto md:justify-end">
              <LanguageSelectorBar
                activeLanguage={language}
                label={t.header.languageLabel}
                onSelect={handleLanguageChange}
                compact
              />
            </div>

            {currentUser && (
              <div className="hidden shrink-0 items-center gap-2 md:flex">
                <span
                  title={currentUser.email}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-3 py-1 text-xs font-semibold text-emerald-900 shadow-xs"
                >
                  <User
                    className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                    aria-hidden="true"
                  />
                  <span className="max-w-[140px] truncate">
                    {currentUser.fullName}
                  </span>
                </span>
                <button
                  type="button"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 active:scale-[0.98] disabled:opacity-60"
                >
                  {isLoggingOut ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  <span className="whitespace-nowrap">
                    {isLoggingOut
                      ? t.header.loggingOut
                      : t.header.logoutButton}
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main
        className={`relative z-10 mx-auto max-w-7xl overflow-x-clip px-4 py-6 sm:px-6 sm:py-8 lg:py-10 ${
          showStickyMobileAnalyze ? "pb-24 md:pb-10" : ""
        }`}
      >
        {/* Hero Intro */}
        <section className="mb-6 text-center sm:mb-8 lg:text-left animate-stagger-in">
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-white/90 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-800 shadow-xs backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>{t.header.statusPill}</span>
          </div>
          <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display bg-gradient-to-r from-emerald-800 via-teal-700 to-cyan-700 bg-clip-text text-3xl font-extrabold tracking-tight text-transparent sm:text-4xl lg:text-[2.65rem]">
                {t.hero.title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base lg:mx-0 mx-auto">
                {t.hero.subtitleLine1} {t.hero.subtitleLine2}
              </p>
            </div>
          </div>
        </section>

        {/* Widescreen Split Studio */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Sticky Scanner Dock */}
          <div className="lg:col-span-5 lg:sticky lg:top-22 lg:max-h-[calc(100vh-6.25rem)] lg:overflow-y-auto pr-1 space-y-4">
            <section className="clinical-card rounded-3xl p-4 sm:p-5 animate-stagger-in delay-75">
            {/* 1. Multi-Select Health Profile Selector */}
            <div className="mb-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                  {t.profiles.heading}
                </label>
                <span className="text-xs text-slate-500">
                  {t.profiles.activeLabel}{" "}
                  <span className="font-semibold text-emerald-700">
                    {localizedSelectedProfiles}
                  </span>
                </span>
              </div>

              <div
                className="flex flex-nowrap gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
                role="group"
                aria-label={t.profiles.heading}
              >
                {HEALTH_PROFILES.map((profile) => {
                  const isSelected = selectedProfiles.includes(profile);
                  const profileStyle = HEALTH_PROFILE_STYLES[profile];
                  const ProfileIcon = profileStyle.icon;
                  return (
                    <button
                      key={profile}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleToggleProfile(profile)}
                      className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] whitespace-nowrap ${
                        isSelected
                          ? profileStyle.activeClass
                          : "border-slate-200/90 bg-white/85 text-slate-700 shadow-xs hover:border-emerald-200 hover:bg-emerald-50/40"
                      }`}
                    >
                      {isSelected ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ProfileIcon
                          className={`h-3.5 w-3.5 shrink-0 ${profileStyle.idleIconClass}`}
                        />
                      )}
                      {t.profiles.labels[profile]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Collapsible Front-of-Pack Claim Input (Optional) */}
            <div className="mb-4">
              <button
                type="button"
                aria-expanded={showClaimInput}
                onClick={() => setShowClaimInput((prev) => !prev)}
                className="inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-slate-200/90 bg-slate-50/80 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50/40 sm:w-auto sm:text-sm"
              >
                <span>{t.claimInput.toggleButton}</span>
                {showClaimInput ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                )}
              </button>

              {showClaimInput && (
                <div className="mt-3 rounded-2xl border border-slate-200/80 bg-slate-50/75 p-3.5">
                  <div className="flex w-full flex-col rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-xs">
                    <span className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                      {t.claimInput.frontPhotoLabel}
                    </span>

                    {isFrontCompressing ? (
                      <div className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-600">
                        <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                        {t.claimInput.compressing}
                      </div>
                    ) : frontPreviewUrl ? (
                      <div className="flex flex-1 items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/50 p-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={frontPreviewUrl}
                            alt={t.claimInput.frontPreviewAlt}
                            className="h-12 w-12 shrink-0 rounded-md border border-emerald-200 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-emerald-900">
                              {frontFileName || t.claimInput.frontPackReady}
                            </p>
                            <p className="text-[11px] text-emerald-700">
                              {t.claimInput.autoExtractHint}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearFrontImage}
                          className="min-h-[44px] shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                        >
                          {t.claimInput.remove}
                        </button>
                      </div>
                    ) : (
                      <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/40">
                          <Upload className="h-4 w-4 text-emerald-600" />
                          <span>{t.claimInput.uploadFrontImage}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) void handleFrontImageUpload(file);
                            }}
                          />
                        </label>

                        <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-400 hover:bg-emerald-50/40">
                          <Camera className="h-4 w-4 text-emerald-700" />
                          <span>{t.claimInput.takeLiveFrontPhoto}</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = "";
                              if (file) void handleFrontImageUpload(file);
                            }}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Scanner Viewfinder Dropzone */}
            <div
              onDragEnter={handleDragEnter}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative rounded-2xl border-2 border-dashed p-3.5 sm:p-4 transition-all duration-300 ${
                isDragging
                  ? "border-emerald-500 bg-emerald-50/80 ring-4 ring-emerald-500/15 shadow-inner"
                  : "border-emerald-200/90 bg-gradient-to-br from-emerald-50/35 via-white/75 to-cyan-50/35 hover:border-emerald-400 hover:bg-emerald-50/45"
              }`}
            >
              {/* Viewfinder Corner Brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 rounded-tl-lg border-l-2 border-t-2 border-emerald-500/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 rounded-tr-lg border-r-2 border-t-2 border-emerald-500/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-emerald-500/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 rounded-br-lg border-b-2 border-r-2 border-emerald-500/60"
              />

              {/* Hidden file inputs */}
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void handleImageSelection(e.target.files?.[0]);
                }}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  void handleImageSelection(e.target.files?.[0]);
                }}
              />

              {isCompressing ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Loader2 className="mb-3 h-8 w-8 animate-spin text-emerald-600" />
                  <p className="text-sm font-semibold text-slate-800">
                    {t.uploadZone.optimizingTitle}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {t.uploadZone.optimizingSubtitle}
                  </p>
                </div>
              ) : previewUrl && compressedFile ? (
                <div className="flex flex-col items-center gap-3">
                  <div
                    className={`relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-sm ${
                      isAnalyzing ? "animate-laser-scan" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt={t.uploadZone.uploadedPreviewAlt}
                      className="max-h-36 sm:max-h-44 w-auto max-w-full object-contain mx-auto p-1.5"
                    />
                    {isAnalyzing && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-emerald-500/5"
                      >
                        <div className="absolute inset-x-0 bottom-2 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300 shadow-sm backdrop-blur-sm">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                            AI + FSSAI SCAN
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex w-full flex-col items-center text-center">
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/90 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.uploadZone.readyBadge}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-slate-500">
                        {t.uploadZone.compressedJpeg(
                          formatBytes(compressedFile.size)
                        )}
                      </span>
                    </div>
                    <p className="mt-1 max-w-full truncate text-xs font-semibold text-slate-800">
                      {compressedFile.name}
                    </p>

                    {isAnalyzing ? (
                      <div
                        role="status"
                        aria-live="polite"
                        className="mt-2.5 w-full space-y-1.5 rounded-xl border border-emerald-200/80 bg-white/95 p-2.5 text-left shadow-xs"
                      >
                        {t.analyze.steps.map((stepText, stepIdx) => {
                          const isActiveStep = stepIdx === analysisStepIndex;
                          const isPastStep = stepIdx < analysisStepIndex;
                          return (
                            <div
                              key={stepText}
                              className={`flex items-center gap-2 text-xs transition-all duration-300 ${
                                isActiveStep
                                  ? "font-bold text-emerald-800"
                                  : isPastStep
                                    ? "font-medium text-emerald-600/80"
                                    : "text-slate-400"
                              }`}
                            >
                              {isActiveStep ? (
                                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-emerald-600" />
                              ) : isPastStep ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                              ) : (
                                <span className="h-2 w-2 shrink-0 rounded-full bg-slate-300" />
                              )}
                              <span>{stepText}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-1 text-[11px] leading-snug text-slate-500">
                        {t.uploadZone.readabilityHint}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-4 text-center">
                  <div className="mb-3 flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 text-emerald-600 shadow-sm ring-1 ring-emerald-200/80 animate-float">
                    <ScanLine className="h-6 w-6" />
                  </div>
                  <p className="font-display text-base font-bold tracking-tight text-slate-900">
                    {isDragging
                      ? t.uploadZone.dropActiveTitle
                      : t.uploadZone.dropIdleTitle}
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                    {t.uploadZone.dropSubtitle}
                  </p>

                  <div className="mt-5 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => uploadInputRef.current?.click()}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 text-sm font-semibold text-slate-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/40 active:scale-[0.98]"
                    >
                      <Upload className="h-4 w-4 text-emerald-600" />
                      {t.uploadZone.uploadButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-800 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:from-emerald-100 hover:to-teal-100 active:scale-[0.98]"
                    >
                      <Camera className="h-4 w-4 text-emerald-700" />
                      {t.uploadZone.cameraButton}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Busy / Auto-Retry Status Banner */}
            {busyStatusMsg && (
              <div
                role="status"
                className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900"
              >
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-600" />
                <span>{busyStatusMsg}</span>
              </div>
            )}

            {/* Error Banner */}
            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
                {isRateLimitError && compressedFile && (
                  <button
                    type="button"
                    disabled={isAnalyzing || retryCountdown > 0}
                    onClick={() =>
                      void runAnalysis(language, {
                        scrollToResults: !result,
                        isLanguageSwitch: Boolean(result),
                      })
                    }
                    className="min-h-[44px] shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 shadow-xs transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {retryCountdown > 0
                      ? t.errors.retryIn(retryCountdown)
                      : t.errors.retryNow}
                  </button>
                )}
              </div>
            )}

            {/* Analyze & Change Image Actions */}
            <div
              className={`mt-4 grid gap-2.5 ${
                previewUrl && compressedFile && !isAnalyzing
                  ? "grid-cols-1 sm:grid-cols-[auto_1fr]"
                  : "grid-cols-1"
              }`}
            >
              {previewUrl && compressedFile && !isAnalyzing && (
                <button
                  type="button"
                  onClick={handleClearImage}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.uploadZone.removeRetake}
                </button>
              )}
              <button
                type="button"
                disabled={
                  isAnalyzing ||
                  isCompressing ||
                  isFrontCompressing ||
                  !compressedFile
                }
                onClick={handleAnalyze}
                className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm sm:text-base font-bold transition-all duration-200 ${
                  compressedFile &&
                  !isAnalyzing &&
                  !isCompressing &&
                  !isFrontCompressing
                    ? "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 text-white shadow-md hover:-translate-y-0.5 active:scale-[0.99] animate-pulse-glow animate-shimmer-cta"
                    : isAnalyzing
                      ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white opacity-90 cursor-wait"
                      : "cursor-not-allowed bg-slate-200/80 text-slate-400"
                }`}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{t.analyze.steps[analysisStepIndex]}</span>
                  </>
                ) : (
                  <>
                    <ScanLine className="h-4 w-4" />
                    {t.analyze.idle}
                  </>
                )}
              </button>
            </div>
          </section>

            {/* Compact Quick Jump & Verdict Snapshot Card (Desktop only when result exists) */}
            {result && (
              <aside
                aria-label="Quick Jump & Verdict Snapshot"
                className="hidden lg:block clinical-card rounded-3xl p-5 animate-stagger-in delay-150"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {t.profiles.activeLabel}
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                      {localizedAnalyzedProfiles}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-3 py-1 font-mono text-xs font-bold tabular-nums ${
                      isFrontOnlyEstimate
                        ? "border-amber-300 bg-amber-50 text-amber-900"
                        : scoreTheme.badgeBg
                    }`}
                  >
                    {isFrontOnlyEstimate
                      ? t.results.frontOnly.naScore
                      : `${clampedScore} / 100`}
                  </span>
                </div>

                <nav
                  aria-label="Audit sections"
                  className="mt-3.5 grid grid-cols-2 gap-2"
                >
                  <a
                    href="#nutrients"
                    className="inline-flex min-h-[38px] items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-900"
                  >
                    <span className="truncate">
                      {t.results.nutrition.calories} · {t.results.nutrition.sugar}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-emerald-600" />
                  </a>
                  <a
                    href="#additives"
                    className="inline-flex min-h-[38px] items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-900"
                  >
                    <span className="truncate">{t.results.insCodes.heading}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-emerald-600" />
                  </a>
                  <a
                    href="#ingredients"
                    className="inline-flex min-h-[38px] items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-900"
                  >
                    <span className="truncate">
                      {t.results.ingredients.heading}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-emerald-600" />
                  </a>
                  <a
                    href="#prolonged-use"
                    className="inline-flex min-h-[38px] items-center justify-between gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/75 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/70 hover:text-emerald-900"
                  >
                    <span className="truncate">
                      {t.results.prolongedUse.heading}
                    </span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-emerald-600" />
                  </a>
                  <a
                    href="#swaps"
                    className="col-span-2 inline-flex min-h-[38px] items-center justify-between gap-1.5 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3 py-1.5 text-xs font-semibold text-emerald-900 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-100/70"
                  >
                    <span className="truncate">{t.results.swaps.heading}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 text-emerald-700" />
                  </a>
                </nav>
              </aside>
            )}
          </div>

          {/* Right Clinical Intelligence Feed */}
          <div className="lg:col-span-7 space-y-6">
            {!result ? (
              <div className="hidden lg:block clinical-card rounded-3xl p-7 animate-stagger-in delay-150">
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-700">
                      {t.results.clinicalEngine.verifiedBadge}
                    </p>
                    <h2 className="font-display mt-1 text-xl font-bold tracking-tight text-slate-900">
                      {t.results.clinicalEngine.cardHeading}
                    </h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                      <ShieldAlert className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.06em] text-slate-800">
                      {t.results.clinicalEngine.hfssStripLabel}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {t.results.nutrition.sugar} · {t.results.nutrition.sodium}{" "}
                      · {t.results.nutrition.totalFat}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                      <FlaskConical className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.06em] text-slate-800">
                      {t.results.clinicalEngine.indexedBadge(124)}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {t.results.insCodes.heading}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                      <Activity className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-xs font-bold uppercase tracking-[0.06em] text-slate-800">
                      {t.results.prolongedUse.heading}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {t.results.swaps.heading}
                    </p>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 px-4 py-3.5 text-xs font-medium text-emerald-900">
                  {t.results.frontOnly.unlockEmptyState}
                </div>
              </div>
            ) : (
              <section
                ref={resultsRef}
                className="space-y-6"
                aria-label={t.results.sectionAriaLabel}
              >
                {/* Live Re-Audit Banner when switching language after scan */}
                {isReAuditingLanguage && (
                  <div
                    role="status"
                    className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900"
                  >
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-600" />
                    <span>
                      {busyStatusMsg ??
                        t.results.reAuditingBanner(
                          getLanguageNativeLabel(language)
                        )}
                    </span>
                  </div>
                )}

                {/* Inline Rate-Limit / Error Banner in Results when switching language fails */}
                {errorMsg && (
                  <div
                    role="alert"
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      <span>{errorMsg}</span>
                    </div>
                    {isRateLimitError && compressedFile && (
                      <button
                        type="button"
                        disabled={isAnalyzing || retryCountdown > 0}
                        onClick={() =>
                          void runAnalysis(language, {
                            scrollToResults: false,
                            isLanguageSwitch: true,
                          })
                        }
                        className="min-h-[44px] shrink-0 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800 shadow-xs transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {retryCountdown > 0
                          ? t.errors.retryIn(retryCountdown)
                          : t.errors.retryNow}
                      </button>
                    )}
                  </div>
                )}

                <div
                  className={`space-y-6 transition-opacity duration-200 ${
                    isReAuditingLanguage ? "opacity-60" : "opacity-100"
                  }`}
                >
                  {/* Hero Cleanliness Score Card */}
                  <div className="clinical-card clinical-card-hover rounded-3xl p-5 sm:p-7 animate-stagger-in">
                    <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:gap-6 sm:text-left">
                      {/* Circular Cleanliness Score Ring */}
                      <div
                        className={`relative flex h-34 w-34 shrink-0 items-center justify-center rounded-full bg-white/95 p-1 ${
                          isFrontOnlyEstimate
                            ? "shadow-[0_0_28px_rgba(100,116,139,0.18)]"
                            : scoreTheme.ringGlow
                        }`}
                      >
                        <svg
                          className="h-full w-full -rotate-90"
                          viewBox="0 0 112 112"
                          aria-hidden="true"
                        >
                          <circle
                            cx="56"
                            cy="56"
                            r={ringRadius}
                            fill="none"
                            strokeWidth="10"
                            className="stroke-slate-100"
                          />
                          <circle
                            cx="56"
                            cy="56"
                            r={ringRadius}
                            fill="none"
                            strokeWidth="10"
                            strokeLinecap="round"
                            strokeDasharray={ringCircumference}
                            strokeDashoffset={ringOffset}
                            className={`${
                              isFrontOnlyEstimate
                                ? "stroke-[#d97706]"
                                : scoreTheme.ringStroke
                            } transition-[stroke-dashoffset] duration-1000 ease-out`}
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          {isFrontOnlyEstimate ? (
                            <>
                              <span className="font-display text-2xl font-extrabold tracking-tight text-slate-700">
                                {t.results.frontOnly.naScore}
                              </span>
                              <span className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-600">
                                {t.results.frontOnly.unverifiedLabel}
                              </span>
                            </>
                          ) : (
                            <>
                              <span
                                className={`font-display text-3xl font-extrabold tracking-tight tabular-nums ${scoreTheme.text}`}
                              >
                                {clampedScore}
                              </span>
                              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] tabular-nums text-slate-400">
                                / 100
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Product Name, Active Profiles & Verdict */}
                      <div className="w-full min-w-0 flex-1 text-center sm:text-left">
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                          {isFrontOnlyEstimate ? (
                            <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900">
                              {t.results.frontOnly.badge}
                            </span>
                          ) : (
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${scoreTheme.badgeBg}`}
                            >
                              {scoreTheme.label}
                            </span>
                          )}
                          {analyzedProfiles.map((profile) => (
                            <span
                              key={profile}
                              className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/80 px-2.5 py-0.5 text-xs font-medium text-slate-700"
                            >
                              {t.profiles.badgePrefix}{" "}
                              {t.profiles.labels[profile]}
                            </span>
                          ))}
                        </div>

                        <h2 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900">
                          {result.productName}
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                          {result.verdict}
                        </p>

                        {/* Dynamic Bar Indicator or Front-Only Callout */}
                        {isFrontOnlyEstimate ? (
                          <div
                            role="status"
                            className="mt-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-left text-xs font-medium leading-relaxed text-amber-950 sm:text-sm"
                          >
                            {result.hasNoClaimsOrBackLabel
                              ? t.results.frontOnly.noClaimsCallout
                              : t.results.frontOnly.claimsFoundCallout}
                          </div>
                        ) : (
                          <div className="mt-4">
                            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                              <span>{t.results.cleanlinessScoreLabel}</span>
                              <span className="font-mono tabular-nums text-slate-700">
                                {clampedScore}%
                              </span>
                            </div>
                            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className={`h-full rounded-full ${scoreTheme.barBg} transition-all duration-1000 ease-out`}
                                style={{
                                  width: `${ringAnimated ? clampedScore : 0}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        {/* FSSAI Red-Hexagon HFSS Warning Strip */}
                        {result.hfssHexagonWarnings &&
                          result.hfssHexagonWarnings.length > 0 && (
                            <div
                              className="mt-4 rounded-2xl border border-red-200 bg-gradient-to-br from-red-50/90 to-rose-50/70 p-3.5 shadow-xs"
                              role="region"
                              aria-label={
                                t.results.clinicalEngine.hfssStripLabel
                              }
                            >
                              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-red-800">
                                {t.results.clinicalEngine.hfssStripLabel}
                              </p>
                              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                {result.hfssHexagonWarnings.map((warning) => (
                                  <div
                                    key={warning.type}
                                    className="flex items-center gap-2.5 rounded-xl border border-red-300/90 bg-white px-3 py-2 shadow-xs"
                                  >
                                    <svg
                                      viewBox="0 0 24 24"
                                      className="h-5 w-5 shrink-0 text-red-600"
                                      aria-hidden="true"
                                    >
                                      <polygon
                                        points="12,2 21,7 21,17 12,22 3,17 3,7"
                                        fill="currentColor"
                                      />
                                      <path
                                        d="M12 7.5v5.5m0 3h.01"
                                        stroke="white"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                      />
                                    </svg>
                                    <div className="min-w-0 text-left">
                                      <p className="text-xs font-extrabold tracking-wide text-red-700">
                                        {warning.type}
                                      </p>
                                      <p className="font-mono text-[11px] font-medium tabular-nums text-red-600/90">
                                        {warning.measuredValue} (
                                        {warning.thresholdValue})
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  </div>

                  {/* Health-Washing Audit Banner */}
                  {shouldShowClaimBanner &&
                    (() => {
                      const claimTheme = getClaimTheme(
                        result.claimAudit.status,
                        t.results.claimAudit
                      );
                      const ClaimIcon = claimTheme.icon;
                      const displayedClaim =
                        result.claimAudit.translatedClaim?.trim() || "";
                      return (
                        <div
                          className={`rounded-2xl border p-5 shadow-sm backdrop-blur-xl transition-all duration-300 ease-out hover:-translate-y-0.5 animate-stagger-in delay-75 ${claimTheme.container}`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/85 shadow-xs">
                              <ClaimIcon
                                className={`h-5 w-5 ${claimTheme.iconColor}`}
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] ${claimTheme.badge}`}
                                >
                                  {claimTheme.label}
                                </span>
                                <span className="text-xs font-semibold opacity-80">
                                  {displayedClaim
                                    ? t.results.claimAudit.auditedClaim(
                                        displayedClaim
                                      )
                                    : t.results.claimAudit.autoExtracted}
                                </span>
                              </div>
                              <h3 className="font-display mt-1.5 text-base font-bold tracking-tight">
                                {t.results.claimAudit.heading}
                              </h3>
                              <p className="mt-1 text-sm leading-relaxed opacity-90">
                                {result.claimAudit.explanation}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                  {/* 4-Card Nutrient Telemetry Strip */}
                  <div
                    id="nutrients"
                    className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 scroll-mt-24 animate-stagger-in delay-150"
                  >
                    {/* Calories Card */}
                    <div
                      className={`clinical-card clinical-card-hover overflow-hidden rounded-2xl ${
                        caloriesListed
                          ? "ring-1 ring-emerald-500/35 border-emerald-200/90"
                          : ""
                      }`}
                    >
                      <div className="h-1 w-full bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-300" />
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                            {t.results.nutrition.calories}
                          </span>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-100/90 text-orange-600 ring-1 ring-orange-200/70">
                            <Flame className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p
                          className={`mt-2.5 font-mono tabular-nums font-semibold ${
                            isFrontOnlyEstimate
                              ? "text-xs text-amber-700"
                              : "text-base xl:text-lg text-slate-900"
                          }`}
                        >
                          {isFrontOnlyEstimate
                            ? t.results.frontOnly.nutrientNotDetected
                            : formatNutritionValue(
                                result.nutritionHighlights.calories,
                                t.results.nutrition.notListed
                              )}
                        </p>
                        {caloriesListed && (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {t.results.nutrition.withinLimit}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Sugar Card */}
                    <div
                      className={`clinical-card clinical-card-hover overflow-hidden rounded-2xl ${
                        sugarExceeded
                          ? "ring-2 ring-rose-500/45 border-rose-300 shadow-[0_0_22px_rgba(239,68,68,0.16)]"
                          : sugarListed
                            ? "ring-1 ring-emerald-500/35 border-emerald-200/90"
                            : ""
                      }`}
                    >
                      <div className="h-1 w-full bg-gradient-to-r from-rose-500 via-pink-400 to-rose-300" />
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                            {t.results.nutrition.sugar}
                          </span>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-rose-100/90 text-rose-600 ring-1 ring-rose-200/70">
                            <Candy className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p
                          className={`mt-2.5 font-mono tabular-nums font-semibold ${
                            isFrontOnlyEstimate
                              ? "text-xs text-amber-700"
                              : sugarExceeded
                                ? "text-base xl:text-lg text-rose-700"
                                : "text-base xl:text-lg text-slate-900"
                          }`}
                        >
                          {isFrontOnlyEstimate
                            ? t.results.frontOnly.nutrientNotDetected
                            : formatNutritionValue(
                                result.nutritionHighlights.sugar,
                                t.results.nutrition.notListed
                              )}
                        </p>
                        {sugarExceeded ? (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            {t.results.nutrition.exceedsHfss}
                          </span>
                        ) : (
                          sugarListed && (
                            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {t.results.nutrition.withinLimit}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    {/* Sodium Card */}
                    <div
                      className={`clinical-card clinical-card-hover overflow-hidden rounded-2xl ${
                        sodiumExceeded
                          ? "ring-2 ring-rose-500/45 border-rose-300 shadow-[0_0_22px_rgba(239,68,68,0.16)]"
                          : sodiumListed
                            ? "ring-1 ring-emerald-500/35 border-emerald-200/90"
                            : ""
                      }`}
                    >
                      <div className="h-1 w-full bg-gradient-to-r from-sky-500 via-cyan-400 to-teal-300" />
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                            {t.results.nutrition.sodium}
                          </span>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-100/90 text-sky-600 ring-1 ring-sky-200/70">
                            <Droplets className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p
                          className={`mt-2.5 font-mono tabular-nums font-semibold ${
                            isFrontOnlyEstimate
                              ? "text-xs text-amber-700"
                              : sodiumExceeded
                                ? "text-base xl:text-lg text-rose-700"
                                : "text-base xl:text-lg text-slate-900"
                          }`}
                        >
                          {isFrontOnlyEstimate
                            ? t.results.frontOnly.nutrientNotDetected
                            : formatNutritionValue(
                                result.nutritionHighlights.sodium,
                                t.results.nutrition.notListed
                              )}
                        </p>
                        {sodiumExceeded ? (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            {t.results.nutrition.exceedsHfss}
                          </span>
                        ) : (
                          sodiumListed && (
                            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {t.results.nutrition.withinLimit}
                            </span>
                          )
                        )}
                      </div>
                    </div>

                    {/* Total Fat Card */}
                    <div
                      className={`clinical-card clinical-card-hover overflow-hidden rounded-2xl ${
                        fatExceeded
                          ? "ring-2 ring-rose-500/45 border-rose-300 shadow-[0_0_22px_rgba(239,68,68,0.16)]"
                          : fatListed
                            ? "ring-1 ring-emerald-500/35 border-emerald-200/90"
                            : ""
                      }`}
                    >
                      <div className="h-1 w-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300" />
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                            {t.results.nutrition.totalFat}
                          </span>
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100/90 text-amber-600 ring-1 ring-amber-200/70">
                            <Utensils className="h-3.5 w-3.5" />
                          </span>
                        </div>
                        <p
                          className={`mt-2.5 font-mono tabular-nums font-semibold ${
                            isFrontOnlyEstimate
                              ? "text-xs text-amber-700"
                              : fatExceeded
                                ? "text-base xl:text-lg text-rose-700"
                                : "text-base xl:text-lg text-slate-900"
                          }`}
                        >
                          {isFrontOnlyEstimate
                            ? t.results.frontOnly.nutrientNotDetected
                            : formatNutritionValue(
                                result.nutritionHighlights.fat,
                                t.results.nutrition.notListed
                              )}
                        </p>
                        {fatExceeded ? (
                          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 ring-1 ring-rose-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            {t.results.nutrition.exceedsHfss}
                          </span>
                        ) : (
                          fatListed && (
                            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                              {t.results.nutrition.withinLimit}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Hidden Sugar Trap Counter, Allergens & Decoded INS Codes */}
                  <div
                    id="additives"
                    className="grid grid-cols-1 gap-4 md:grid-cols-3 scroll-mt-24 animate-stagger-in delay-150"
                  >
                    {/* Hidden Sugar Count + Allergens */}
                    <div className="clinical-card clinical-card-hover flex flex-col gap-4 rounded-2xl p-5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                            {t.results.hiddenSugar.heading}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums ${
                              isFrontOnlyEstimate
                                ? "bg-amber-100 text-amber-800"
                                : result.hiddenSugarCount > 0
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {isFrontOnlyEstimate
                              ? t.results.frontOnly.unverifiedLabel
                              : t.results.hiddenSugar.aliasCount(
                                  result.hiddenSugarCount
                                )}
                          </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                          {isFrontOnlyEstimate
                            ? t.results.frontOnly.hiddenSugarMissingLabel
                            : result.hiddenSugarCount > 0
                              ? t.results.hiddenSugar.detected(
                                  result.hiddenSugarCount
                                )
                              : t.results.hiddenSugar.noneDetected}
                        </p>
                      </div>

                      <div className="border-t border-slate-100 pt-4">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                          {t.results.allergens.heading}
                        </span>
                        {result.allergens.length > 0 ? (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {result.allergens.map((allergen) => (
                              <span
                                key={allergen}
                                className="inline-flex items-center rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900"
                              >
                                {allergen}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="mt-1.5 text-xs text-slate-500">
                            {t.results.allergens.noneFlagged}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Decoded INS Codes */}
                    <div className="clinical-card clinical-card-hover rounded-2xl p-5 md:col-span-2">
                      <div className="mb-3 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FlaskConical className="h-4 w-4 text-emerald-600" />
                          <h3 className="font-display text-sm font-bold tracking-tight text-slate-900">
                            {t.results.insCodes.heading}
                          </h3>
                        </div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-slate-600">
                          {t.results.insCodes.foundCount(
                            result.decodedInsCodes.length
                          )}
                        </span>
                      </div>

                      {result.decodedInsCodes.length > 0 ? (
                        <div className="space-y-2.5">
                          {result.decodedInsCodes.map((ins) => {
                            const officialCode = formatOfficialInsCode(ins.code);
                            const localizedCode = formatLocalizedInsCode(
                              ins.code,
                              language
                            );
                            return (
                              <div
                                key={`${ins.code}-${ins.plainName}`}
                                className="rounded-xl border border-slate-200/80 border-l-[3px] border-l-teal-500 bg-white/85 p-3 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-white">
                                    {language === "English"
                                      ? officialCode
                                      : `${localizedCode} · ${officialCode}`}
                                  </span>
                                  <span className="text-sm font-semibold text-slate-900">
                                    {ins.plainName}
                                  </span>
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                  {ins.risk}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-500">
                          {t.results.insCodes.noneFound}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Ingredient Breakdown */}
                  <div
                    id="ingredients"
                    className="clinical-card rounded-3xl p-5 sm:p-6 scroll-mt-24 animate-stagger-in delay-225"
                  >
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                          {t.results.ingredients.heading}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {t.results.ingredients.subtitle(
                            localizedAnalyzedProfiles
                          )}
                        </p>
                      </div>

                      <div
                        className="flex flex-nowrap gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
                        role="tablist"
                        aria-label={t.results.ingredients.filterAriaLabel}
                      >
                        {INGREDIENT_FILTERS.map((filter) => {
                          const active = ingredientFilter === filter;
                          return (
                            <button
                              key={filter}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setIngredientFilter(filter)}
                              className={`min-h-[44px] sm:min-h-[36px] shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                                active
                                  ? "bg-slate-900 text-white shadow-xs"
                                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                              }`}
                            >
                              {t.results.ingredients.filters[filter]}{" "}
                              <span className="font-mono tabular-nums">
                                ({ingredientCounts[filter]})
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {filteredIngredients.length > 0 ? (
                      <div className="space-y-3">
                        {filteredIngredients.map((item, idx) => {
                          const style = getRatingStyle(
                            item.rating,
                            t.results.ingredients.ratings
                          );
                          return (
                            <div
                              key={`${item.name}-${idx}`}
                              className={`rounded-xl border border-slate-200/90 border-l-[3px] ${style.cardBorder} bg-white/90 p-4 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4 className="font-display text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                                  {item.name}
                                </h4>
                                <span
                                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
                                >
                                  <span
                                    className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                                  />
                                  {style.label}
                                </span>
                              </div>
                              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                                {item.reason}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                        {isFrontOnlyEstimate
                          ? t.results.frontOnly.ingredientsMissingLabel
                          : t.results.ingredients.noMatches(
                              t.results.ingredients.filters[ingredientFilter]
                            )}
                      </div>
                    )}
                  </div>

                  {/* Deterministic Clinical & FSSAI Rule Breakdown Card */}
                  <div className="clinical-card rounded-3xl p-4 sm:p-6 animate-stagger-in delay-225">
                    <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                          <ShieldCheck className="h-5 w-5 text-emerald-400" />
                        </div>
                        <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                          {t.results.clinicalEngine.cardHeading}
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                          {t.results.clinicalEngine.verifiedBadge}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-mono text-xs font-semibold tabular-nums text-slate-700">
                          <FlaskConical className="h-3.5 w-3.5 text-slate-600" />
                          {t.results.clinicalEngine.indexedBadge(
                            result.indexedAdditiveCount ?? 100
                          )}
                        </span>
                      </div>
                    </div>

                    {/* All Sugars & Syrups + Top-3 Ingredient Order Flags */}
                    <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                          {t.results.clinicalEngine.allSugarsHeading}
                        </h4>
                        {(result.directSugarsFound &&
                          result.directSugarsFound.length > 0) ||
                        (result.hiddenSugarsFound &&
                          result.hiddenSugarsFound.length > 0) ? (
                          <div className="flex flex-wrap gap-1.5">
                            {result.directSugarsFound?.map((item, idx) => (
                              <span
                                key={`direct-${item.rank}-${item.ingredient}-${idx}`}
                                className="inline-flex max-w-full break-words items-center rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-900"
                              >
                                {t.results.clinicalEngine.directSugarBadge(
                                  item.ingredient,
                                  item.rank
                                )}
                              </span>
                            ))}
                            {result.hiddenSugarsFound?.map((item, idx) => (
                              <span
                                key={`hidden-${item.rank}-${item.ingredient}-${idx}`}
                                className="inline-flex max-w-full break-words items-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800"
                              >
                                {t.results.clinicalEngine.hiddenSugarBadge(
                                  item.ingredient,
                                  item.rank
                                )}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500">
                            {t.results.clinicalEngine.noSugarsOrSyrups}
                          </p>
                        )}
                      </div>

                      <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                        <h4 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                          {t.results.clinicalEngine.top3Heading}
                        </h4>
                        {result.top3Alerts && result.top3Alerts.length > 0 ? (
                          <ul className="space-y-2">
                            {result.top3Alerts.map((alert, idx) => (
                              <li
                                key={`${alert.position}-${alert.flagType}-${idx}`}
                                className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-950"
                              >
                                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                                <div className="min-w-0">
                                  <p className="break-words font-semibold text-amber-950">
                                    {alert.reason}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-slate-500">
                            {t.results.clinicalEngine.noTop3Flags}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Full Classified Ingredient List (#1..#N by Weight) */}
                    {result.classifiedIngredients &&
                      result.classifiedIngredients.length > 0 && (
                        <div className="mb-6">
                          <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                            {
                              t.results.clinicalEngine
                                .classifiedIngredientsHeading
                            }
                          </h4>
                          <div className="divide-y divide-slate-200/80 rounded-xl border border-slate-200 bg-slate-50/40">
                            {result.classifiedIngredients.map((entry) => (
                              <div
                                key={`${entry.rank}-${entry.ingredient}`}
                                className="flex flex-col justify-between gap-2 px-3.5 py-2.5 transition-colors hover:bg-white/90 sm:flex-row sm:items-center"
                              >
                                <div className="flex min-w-0 items-start gap-2.5 text-xs">
                                  <span className="mt-0.5 inline-flex shrink-0 rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-slate-800">
                                    #{entry.rank}
                                  </span>
                                  <span className="break-words font-medium text-slate-900">
                                    {entry.ingredient}
                                  </span>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {entry.roles.map((role) => {
                                    const roleStyle =
                                      role === "Direct Added Sugar" ||
                                      role === "Hidden Sugar / Syrup"
                                        ? "border-rose-200 bg-rose-50 text-rose-800"
                                        : role === "Palm / Hydrogenated Fat" ||
                                            role === "Refined Flour"
                                          ? "border-amber-200 bg-amber-50 text-amber-900"
                                          : role.startsWith("FSSAI Additive")
                                            ? "border-indigo-200 bg-indigo-50 text-indigo-800"
                                            : "border-emerald-200 bg-emerald-50 text-emerald-800";
                                    return (
                                      <span
                                        key={role}
                                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${roleStyle}`}
                                      >
                                        {role}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                    {/* Matched FSSAI INS Additives */}
                    <div className="mb-6">
                      <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                        {t.results.clinicalEngine.matchedAdditivesHeading}
                      </h4>
                      {result.matchedInsAdditives &&
                      result.matchedInsAdditives.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          {result.matchedInsAdditives.map((additive) => {
                            const riskBadgeClass =
                              additive.riskTier === "high"
                                ? "border-rose-200 bg-rose-100 text-rose-800"
                                : additive.riskTier === "moderate"
                                  ? "border-amber-200 bg-amber-100 text-amber-800"
                                  : "border-emerald-200 bg-emerald-100 text-emerald-800";
                            const leftBarClass =
                              additive.riskTier === "high"
                                ? "border-l-rose-500"
                                : additive.riskTier === "moderate"
                                  ? "border-l-amber-500"
                                  : "border-l-emerald-500";
                            const riskLabel =
                              additive.riskTier === "high"
                                ? t.results.clinicalEngine.riskHigh
                                : additive.riskTier === "moderate"
                                  ? t.results.clinicalEngine.riskModerate
                                  : t.results.clinicalEngine.riskLow;
                            return (
                              <div
                                key={additive.code}
                                className={`min-w-0 rounded-xl border border-slate-200/90 border-l-[3px] ${leftBarClass} bg-white/90 p-3.5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <span className="shrink-0 rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-white">
                                      INS {additive.code}
                                    </span>
                                    <span className="break-words text-sm font-bold text-slate-900">
                                      {additive.name}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${riskBadgeClass}`}
                                    >
                                      {riskLabel}
                                    </span>
                                    <span
                                      className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                                        additive.kidsSafe
                                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                          : "border-red-300 bg-red-100 text-red-900"
                                      }`}
                                    >
                                      {additive.kidsSafe
                                        ? t.results.clinicalEngine.kidsSafeYes
                                        : t.results.clinicalEngine.kidsSafeNo}
                                    </span>
                                  </div>
                                </div>
                                <p className="mt-1 text-[11px] font-semibold text-slate-500">
                                  {additive.category}
                                </p>
                                <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-600">
                                  {additive.regulatoryNote}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                          {t.results.clinicalEngine.noAdditivesMatched}
                        </p>
                      )}
                    </div>

                    {/* Point-by-Point Score Audit Trail Table */}
                    {isFrontOnlyEstimate ? (
                      <div>
                        <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                          {t.results.clinicalEngine.auditTrailHeading}
                        </h4>
                        <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-5 text-center text-xs font-medium text-amber-900">
                          {t.results.frontOnly.unlockEmptyState}
                        </div>
                      </div>
                    ) : (
                      result.ruleAuditTrail &&
                      result.ruleAuditTrail.length > 0 && (
                        <div>
                          <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                            {t.results.clinicalEngine.auditTrailHeading}
                          </h4>
                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full border-collapse text-left text-xs sm:text-sm">
                              <thead className="bg-slate-100/80 text-[11px] uppercase tracking-[0.06em] text-slate-600">
                                <tr>
                                  <th className="px-3 py-2.5 font-semibold sm:px-4">
                                    {t.results.clinicalEngine.auditColRule}
                                  </th>
                                  <th className="px-3 py-2.5 font-semibold sm:px-4">
                                    {t.results.clinicalEngine.auditColDetail}
                                  </th>
                                  <th className="whitespace-nowrap px-3 py-2.5 text-right font-semibold sm:px-4">
                                    {t.results.clinicalEngine.auditColPoints}
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200/80 bg-white">
                                {result.ruleAuditTrail.map((row, idx) => (
                                  <tr key={`${row.rule}-${idx}`}>
                                    <td className="px-3 py-2.5 font-semibold text-slate-900 sm:px-4">
                                      {row.rule}
                                    </td>
                                    <td className="break-words px-3 py-2.5 text-slate-600 sm:px-4">
                                      {row.detail}
                                    </td>
                                    <td
                                      className={`whitespace-nowrap px-3 py-2.5 text-right font-mono font-bold tabular-nums sm:px-4 ${
                                        row.category === "baseline"
                                          ? "text-slate-700"
                                          : row.pointsDelta > 0
                                            ? "text-emerald-600"
                                            : row.pointsDelta < 0
                                              ? "text-rose-600"
                                              : "text-slate-500"
                                      }`}
                                    >
                                      {row.category === "baseline"
                                        ? row.pointsDelta
                                        : row.pointsDelta > 0
                                          ? `+${row.pointsDelta}`
                                          : row.pointsDelta}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                              <tfoot className="border-t-2 border-slate-200 bg-slate-50">
                                <tr>
                                  <td
                                    colSpan={2}
                                    className="px-3 py-2.5 font-bold text-slate-900 sm:px-4"
                                  >
                                    {t.results.clinicalEngine.finalScoreLabel}
                                  </td>
                                  <td
                                    className={`whitespace-nowrap px-3 py-2.5 text-right font-mono text-sm font-extrabold tabular-nums sm:px-4 ${scoreTheme.text}`}
                                  >
                                    {clampedScore} / 100
                                  </td>
                                </tr>
                              </tfoot>
                            </table>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  {/* Prolonged Use: Long-Term Body Impact */}
                  {isFrontOnlyEstimate ? (
                    <div
                      id="prolonged-use"
                      className="clinical-card rounded-3xl p-6 scroll-mt-24 animate-stagger-in delay-300"
                    >
                      <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-4">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-200">
                          <Activity className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                            {t.results.prolongedUse.heading}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {t.results.prolongedUse.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-5 text-center text-xs font-medium text-amber-900">
                        {t.results.frontOnly.unlockEmptyState}
                      </div>
                    </div>
                  ) : (
                    result.prolongedUseImpacts &&
                    result.prolongedUseImpacts.length > 0 && (
                      <div
                        id="prolonged-use"
                        className="clinical-card rounded-3xl p-5 sm:p-6 scroll-mt-24 animate-stagger-in delay-300"
                      >
                        <div className="mb-5 flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-200">
                              <Activity className="h-5 w-5" />
                            </div>
                            <div>
                              <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                                {t.results.prolongedUse.heading}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {t.results.prolongedUse.subtitle}
                              </p>
                            </div>
                          </div>

                          {result.recommendedConsumptionFrequency && (
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-medium text-slate-500">
                                {t.results.prolongedUse.frequencyLabel}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                                  result.prolongedUseImpacts.some(
                                    (p) => p.severity === "High Risk"
                                  )
                                    ? "border-rose-200 bg-rose-50 text-rose-800"
                                    : result.prolongedUseImpacts.some(
                                          (p) => p.severity === "Moderate Risk"
                                        )
                                      ? "border-amber-200 bg-amber-50 text-amber-800"
                                      : "border-emerald-200 bg-emerald-50 text-emerald-800"
                                }`}
                              >
                                <Clock className="h-3.5 w-3.5" />
                                {result.recommendedConsumptionFrequency}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                          {result.prolongedUseImpacts.map((impact) => {
                            const severityTheme =
                              impact.severity === "High Risk"
                                ? {
                                    card: "border-rose-200 border-l-[3px] border-l-rose-500 bg-white/95",
                                    header:
                                      "bg-rose-50/75 border-b border-rose-100",
                                    badge:
                                      "border-rose-200 bg-rose-100 text-rose-800",
                                    label:
                                      t.results.prolongedUse.severityLabels
                                        .high,
                                  }
                                : impact.severity === "Moderate Risk"
                                  ? {
                                      card: "border-amber-200 border-l-[3px] border-l-amber-500 bg-white/95",
                                      header:
                                        "bg-amber-50/75 border-b border-amber-100",
                                      badge:
                                        "border-amber-200 bg-amber-100 text-amber-900",
                                      label:
                                        t.results.prolongedUse.severityLabels
                                          .moderate,
                                    }
                                  : {
                                      card: "border-emerald-200 border-l-[3px] border-l-emerald-500 bg-white/95",
                                      header:
                                        "bg-emerald-50/75 border-b border-emerald-100",
                                      badge:
                                        "border-emerald-200 bg-emerald-100 text-emerald-800",
                                      label:
                                        t.results.prolongedUse.severityLabels
                                          .low,
                                    };

                            return (
                              <div
                                key={impact.organSystem}
                                className={`flex flex-col justify-between overflow-hidden rounded-2xl border shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${severityTheme.card}`}
                              >
                                <div>
                                  <div
                                    className={`flex flex-wrap items-center justify-between gap-2 px-4 py-3 ${severityTheme.header}`}
                                  >
                                    <h4 className="font-display text-sm font-bold tracking-tight text-slate-900">
                                      {t.results.prolongedUse.organSystemLabels[
                                        impact.organSystem
                                      ] ?? impact.organSystem}
                                    </h4>
                                    <span
                                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${severityTheme.badge}`}
                                    >
                                      {severityTheme.label}
                                    </span>
                                  </div>

                                  <div className="p-4">
                                    {/* Triggered By Tags */}
                                    <div>
                                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                                        {
                                          t.results.prolongedUse
                                            .triggeredByLabel
                                        }
                                        :
                                      </span>
                                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                                        {impact.triggeredBy.map((trigger) => (
                                          <span
                                            key={trigger}
                                            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                                          >
                                            {trigger}
                                          </span>
                                        ))}
                                      </div>
                                    </div>

                                    {/* Immediate Effect */}
                                    <div className="mt-3">
                                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                                        {
                                          t.results.prolongedUse
                                            .immediateEffectLabel
                                        }
                                      </p>
                                      <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                                        {impact.shortTermEffect}
                                      </p>
                                    </div>

                                    {/* Prolonged Daily Use (6–24 Months) */}
                                    <div className="mt-2.5">
                                      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                                        {
                                          t.results.prolongedUse
                                            .longTermImpactLabel
                                        }
                                      </p>
                                      <p className="mt-0.5 text-xs leading-relaxed text-slate-800">
                                        {impact.longTermImpact}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-2.5">
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                                    <Clock className="h-3 w-3 text-slate-500" />
                                    {impact.safeConsumptionFrequency}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {result.icmrNinDisclaimer && (
                          <p className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-[11px] leading-relaxed text-slate-600">
                            {result.icmrNinDisclaimer}
                          </p>
                        )}
                      </div>
                    )
                  )}

                  {/* 3 Healthier Everyday Swaps */}
                  <div
                    id="swaps"
                    className="clinical-card rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/75 via-teal-50/40 to-white p-5 sm:p-6 scroll-mt-24 animate-stagger-in delay-300"
                  >
                    <div className="mb-4 flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                        <Leaf className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="font-display text-lg font-bold tracking-tight text-slate-900">
                          {t.results.swaps.heading}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {t.results.swaps.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {result.healthierSwaps.slice(0, 3).map((swap, idx) => (
                        <div
                          key={`${swap.name}-${idx}`}
                          className="relative flex flex-col justify-between rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-50/90 via-teal-50/55 to-white p-4 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
                        >
                          <div>
                            <div className="mb-2.5 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-800 ring-1 ring-emerald-200/80">
                                <Award className="h-3 w-3" />
                                {t.results.swaps.swapNumber(idx + 1)}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 text-emerald-500" />
                            </div>
                            <h4 className="font-display text-base font-bold tracking-tight text-slate-900">
                              {swap.name}
                            </h4>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                              {swap.whyBetter}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Frosted Thumb-Zone Sticky Mobile Analyze Bar (< 768px) */}
      {showStickyMobileAnalyze && (
        <div className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-4 z-40 rounded-2xl border border-emerald-200/80 bg-white/85 p-2 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.2)] backdrop-blur-xl md:hidden">
          <button
            type="button"
            disabled={
              isAnalyzing ||
              isCompressing ||
              isFrontCompressing ||
              !compressedFile
            }
            onClick={handleAnalyze}
            className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold text-white shadow-md transition-all duration-200 active:scale-[0.98] ${
              isAnalyzing
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 opacity-90"
                : "bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 animate-pulse-glow animate-shimmer-cta"
            } disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>{t.analyze.steps[analysisStepIndex]}</span>
              </>
            ) : (
              <>
                <ScanLine className="h-4 w-4" />
                {t.analyze.idle}
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
