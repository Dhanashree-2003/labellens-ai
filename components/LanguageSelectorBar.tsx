"use client";

import React from "react";
import { Languages } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/i18n";
import type { Language } from "@/lib/types";

interface LanguageSelectorBarProps {
  activeLanguage: Language;
  label?: string;
  onSelect: (nextLang: Language) => void;
  compact?: boolean;
}

/**
 * Segmented toggle bar for switching UI and audit report language (`English`, `Hindi`, `Marathi`).
 *
 * @param props - Active language, optional accessible label, selection callback, and compact mode flag.
 * @returns Rendered language selector button group.
 */
export default function LanguageSelectorBar({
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
