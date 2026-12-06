"use client";

import React from "react";
import { ArrowRight, Award, Leaf } from "lucide-react";
import type { HealthierSwap, UiTextDictionary } from "@/lib/types";

interface HealthierSwapsCardProps {
  swaps: HealthierSwap[];
  t: UiTextDictionary;
}

/**
 * Displays up to 3 healthier everyday household swaps tailored to the user's profiles.
 *
 * @param props - Healthier swap recommendations and localized UI dictionary.
 * @returns Healthier swaps card element.
 */
export default function HealthierSwapsCard({
  swaps,
  t,
}: HealthierSwapsCardProps) {
  return (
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
          <p className="text-xs text-slate-500">{t.results.swaps.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {swaps.slice(0, 3).map((swap, idx) => (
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
  );
}
