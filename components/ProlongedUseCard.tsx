"use client";

import React from "react";
import { Activity, Clock } from "lucide-react";
import type { AnalysisResult, UiTextDictionary } from "@/lib/types";

interface ProlongedUseCardProps {
  result: AnalysisResult;
  isFrontOnlyEstimate: boolean;
  t: UiTextDictionary;
}

/**
 * Displays the Prolonged Use: Long-Term Body Impact card (6–24+ month organ-system
 * projections and recommended consumption frequency), or a prompt to upload the back label
 * for front-only photos.
 *
 * @param props - Analysis result, front-only flag, and localized UI dictionary.
 * @returns Prolonged-use organ impact card element, or `null` if no impacts exist.
 */
export default function ProlongedUseCard({
  result,
  isFrontOnlyEstimate,
  t,
}: ProlongedUseCardProps) {
  if (isFrontOnlyEstimate) {
    return (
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
    );
  }

  if (!result.prolongedUseImpacts || result.prolongedUseImpacts.length === 0) {
    return null;
  }

  return (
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
                  header: "bg-rose-50/75 border-b border-rose-100",
                  badge: "border-rose-200 bg-rose-100 text-rose-800",
                  label: t.results.prolongedUse.severityLabels.high,
                }
              : impact.severity === "Moderate Risk"
                ? {
                    card: "border-amber-200 border-l-[3px] border-l-amber-500 bg-white/95",
                    header: "bg-amber-50/75 border-b border-amber-100",
                    badge: "border-amber-200 bg-amber-100 text-amber-900",
                    label: t.results.prolongedUse.severityLabels.moderate,
                  }
                : {
                    card: "border-emerald-200 border-l-[3px] border-l-emerald-500 bg-white/95",
                    header: "bg-emerald-50/75 border-b border-emerald-100",
                    badge: "border-emerald-200 bg-emerald-100 text-emerald-800",
                    label: t.results.prolongedUse.severityLabels.low,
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
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {t.results.prolongedUse.triggeredByLabel}:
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

                  <div className="mt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {t.results.prolongedUse.immediateEffectLabel}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-700">
                      {impact.shortTermEffect}
                    </p>
                  </div>

                  <div className="mt-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                      {t.results.prolongedUse.longTermImpactLabel}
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
  );
}
