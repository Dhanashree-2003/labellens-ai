"use client";

import React from "react";
import { AlertTriangle, FlaskConical, ShieldCheck } from "lucide-react";
import type { AnalysisResult, UiTextDictionary } from "@/lib/types";

interface ClinicalEngineCardProps {
  result: AnalysisResult;
  isFrontOnlyEstimate: boolean;
  clampedScore: number;
  scoreThemeTextClass: string;
  t: UiTextDictionary;
}

/**
 * Renders the Deterministic Clinical & FSSAI Rule Breakdown card, including
 * detected sugars/syrups, top-3 ingredient alerts, classified ingredients,
 * matched FSSAI INS additives, and the point-by-point score audit trail.
 *
 * @param props - Analysis result, front-only flag, score display props, and localized dictionary.
 * @returns Clinical rule breakdown card element.
 */
export default function ClinicalEngineCard({
  result,
  isFrontOnlyEstimate,
  clampedScore,
  scoreThemeTextClass,
  t,
}: ClinicalEngineCardProps) {
  return (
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
          {(result.directSugarsFound && result.directSugarsFound.length > 0) ||
          (result.hiddenSugarsFound && result.hiddenSugarsFound.length > 0) ? (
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
      {result.classifiedIngredients && result.classifiedIngredients.length > 0 && (
        <div className="mb-6">
          <h4 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
            {t.results.clinicalEngine.classifiedIngredientsHeading}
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
        {result.matchedInsAdditives && result.matchedInsAdditives.length > 0 ? (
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
                      className={`whitespace-nowrap px-3 py-2.5 text-right font-mono text-sm font-extrabold tabular-nums sm:px-4 ${scoreThemeTextClass}`}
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
  );
}
