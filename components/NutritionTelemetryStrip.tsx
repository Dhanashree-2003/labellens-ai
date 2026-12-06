"use client";

import React from "react";
import { Candy, Droplets, Flame, Utensils } from "lucide-react";
import type { AnalysisResult, UiTextDictionary } from "@/lib/types";

interface NutritionTelemetryStripProps {
  result: AnalysisResult;
  isFrontOnlyEstimate: boolean;
  t: UiTextDictionary;
}

function formatNutritionValue(value: string, notListedLabel: string): string {
  if (!value || value.trim().toLowerCase() === "not listed") {
    return notListedLabel;
  }
  return value;
}

function isNutrientListed(value: string | undefined, isFrontOnlyEstimate: boolean): boolean {
  return Boolean(
    !isFrontOnlyEstimate &&
      value &&
      value.trim().toLowerCase() !== "not listed"
  );
}

/**
 * Displays the 4-card nutrient telemetry strip (Calories, Sugar, Sodium, Total Fat)
 * with FSSAI HFSS limit badges and front-only / `"Not Listed"` fallbacks.
 *
 * @param props - Analysis result, front-only flag, and localized dictionary.
 * @returns Grid of 4 nutrient summary cards.
 */
export default function NutritionTelemetryStrip({
  result,
  isFrontOnlyEstimate,
  t,
}: NutritionTelemetryStripProps) {
  const hfssWarnings = result.hfssHexagonWarnings ?? [];
  const sugarExceeded = hfssWarnings.some(
    (w) => w.type === "HIGH IN TOTAL SUGAR"
  );
  const sodiumExceeded = hfssWarnings.some(
    (w) => w.type === "HIGH IN SALT / SODIUM"
  );
  const fatExceeded =
    hfssWarnings.some((w) => w.type === "HIGH IN SATURATED FAT") ||
    Boolean(
      result.ruleAuditTrail?.some(
        (r) =>
          r.rule.toLowerCase().includes("trans fat") && r.pointsDelta < 0
      )
    );

  const caloriesListed = isNutrientListed(
    result.nutritionHighlights.calories,
    isFrontOnlyEstimate
  );
  const sugarListed = isNutrientListed(
    result.nutritionHighlights.sugar,
    isFrontOnlyEstimate
  );
  const sodiumListed = isNutrientListed(
    result.nutritionHighlights.sodium,
    isFrontOnlyEstimate
  );
  const fatListed = isNutrientListed(
    result.nutritionHighlights.fat,
    isFrontOnlyEstimate
  );

  return (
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
  );
}
