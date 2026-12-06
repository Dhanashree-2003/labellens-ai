import { PROLONGED_USE_TRANSLATIONS } from "@/lib/constants";
import type { Language, ProlongedUseImpact } from "@/lib/types";

/**
 * Localizes deterministic prolonged-use organ impact predictions, recommended
 * frequency labels, disclaimers, and front-only callouts into Hindi or Marathi.
 *
 * @param params - English clinical prolonged-use output fields.
 * @param language - Target UI language (`English`, `Hindi`, or `Marathi`).
 * @returns Localized copy of the prolonged-use output payload.
 */
export function localizeProlongedUseOutput(
  params: {
    prolongedUseImpacts: ProlongedUseImpact[];
    recommendedConsumptionFrequency: string;
    icmrNinDisclaimer: string;
    frontOnlyMessage?: string;
  },
  language: Language
): {
  prolongedUseImpacts: ProlongedUseImpact[];
  recommendedConsumptionFrequency: string;
  icmrNinDisclaimer: string;
  frontOnlyMessage?: string;
} {
  if (language === "English") {
    return params;
  }

  const dict = PROLONGED_USE_TRANSLATIONS[language];
  const translate = (text: string) => dict[text] ?? text;

  return {
    prolongedUseImpacts: params.prolongedUseImpacts.map((impact) => ({
      ...impact,
      shortTermEffect: translate(impact.shortTermEffect),
      longTermImpact: translate(impact.longTermImpact),
      safeConsumptionFrequency: translate(impact.safeConsumptionFrequency),
    })),
    recommendedConsumptionFrequency: translate(
      params.recommendedConsumptionFrequency
    ),
    icmrNinDisclaimer: translate(params.icmrNinDisclaimer),
    frontOnlyMessage: params.frontOnlyMessage
      ? translate(params.frontOnlyMessage)
      : undefined,
  };
}
