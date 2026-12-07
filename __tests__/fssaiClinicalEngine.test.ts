import {
  evaluateClinicalRules,
  FSSAI_INS_DATABASE,
  scanTextForFssaiAdditives,
  type RawNutritionPer100g,
} from "@/lib/fssaiClinicalEngine";
import type { HealthProfile } from "@/lib/i18n";

const CLEAN_NUTRITION: RawNutritionPer100g = {
  calories: 360,
  total_sugar_g: 2,
  added_sugar_g: 0,
  saturated_fat_g: 1.5,
  sodium_mg: 20,
  trans_fat_g: 0,
  protein_g: 8,
  fiber_g: 4,
};

const EMPTY_NUTRITION: RawNutritionPer100g = {
  calories: null,
  total_sugar_g: null,
  added_sugar_g: null,
  saturated_fat_g: null,
  sodium_mg: null,
  trans_fat_g: null,
  protein_g: null,
  fiber_g: null,
};

describe("scanTextForFssaiAdditives (Indian INS Additive Lookups)", () => {
  it("resolves INS and E-number prefixes, roman sub-variants, and trailing letter codes", () => {
    const codes = scanTextForFssaiAdditives(
      "Raising Agents (INS 500(ii), E-503(ii)), Colour (INS 150d), Preservative (E211), Emulsifier (INS 322)"
    );
    expect(codes).toEqual(expect.arrayContaining(["500", "503", "150d", "211", "322"]));
  });

  it("resolves parenthesized additive lists without false positives on nutrition measurements", () => {
    const codes = scanTextForFssaiAdditives(
      "Nutrition (100 g), Energy (200mg), RDA (100%), Volume (500ml), Emulsifiers (471, 476), Thickener (415)"
    );
    expect(codes).toEqual(expect.arrayContaining(["471", "476", "415"]));
    expect(codes).not.toContain("100");
    expect(codes).not.toContain("200");
    expect(codes).not.toContain("500");
  });

  it("resolves bare INS codes and chemical/Indian aliases case-insensitively", () => {
    expect(scanTextForFssaiAdditives("211")).toEqual(["211"]);
    expect(scanTextForFssaiAdditives("500(ii)")).toEqual(["500"]);
    expect(scanTextForFssaiAdditives("Turmeric Extract and Ajinomoto")).toEqual(
      expect.arrayContaining(["100", "621"])
    );
  });

  it("identifies FSSAI allergen-flagged INS additives (sulphites, soy lecithin, propyl gallate)", () => {
    const codes = scanTextForFssaiAdditives(
      "Preservatives (INS 220, INS 223), Antioxidant (INS 310), Emulsifier (Soya Lecithin)"
    );
    expect(codes).toEqual(expect.arrayContaining(["220", "223", "310", "322"]));
    expect(FSSAI_INS_DATABASE["220"].regulatoryNote.toLowerCase()).toContain("allergen");
    expect(FSSAI_INS_DATABASE["223"].regulatoryNote.toLowerCase()).toContain("allergen");
    expect(FSSAI_INS_DATABASE["310"].regulatoryNote.toLowerCase()).toContain("allergen");
    expect(FSSAI_INS_DATABASE["322"].regulatoryNote.toLowerCase()).toContain("allergen");
  });
});

describe("evaluateClinicalRules across all health profiles", () => {
  it("applies General FSSAI/ICMR-NIN thresholds (sugar > 22.5g, sodium > 600mg, satFat > 5g, transFat > 0.2g)", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 520,
        total_sugar_g: 25,
        saturated_fat_g: 6,
        sodium_mg: 650,
        trans_fat_g: 0.5,
        protein_g: 5,
        fiber_g: 2,
      },
      rawIngredients: ["Whole Wheat Flour", "Sunflower Oil"],
      activeProfiles: ["General"],
    });

    // 90 - 22 (sugar) - 20 (sodium) - 16 (sat fat) - 20 (trans fat) = 12
    expect(result.cleanlinessScore).toBe(12);
    expect(result.verdictLabel).toBe("Ultra-Processed / Avoid");
    expect(result.hfssHexagonWarnings.map((w) => w.type)).toEqual([
      "HIGH IN TOTAL SUGAR",
      "HIGH IN SALT / SODIUM",
      "HIGH IN SATURATED FAT",
    ]);
  });

  it("applies Diabetic stricter sugar thresholds (>10g HFSS, >5g caution), top-3 sugar penalty, and fiber buffer credit", () => {
    // 12g sugar triggers Diabetic HFSS (>10g -> -28) whereas General (>22.5g) would not
    const diabeticResult = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        total_sugar_g: 12,
        fiber_g: 7, // +10 diabetic glycemic buffer vs +7 general
      },
      rawIngredients: ["Oats", "Cane Sugar", "Refined Wheat Flour (Maida)"],
      activeProfiles: ["Diabetic"],
    });

    const generalResult = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        total_sugar_g: 12,
        fiber_g: 7,
      },
      rawIngredients: ["Oats", "Cane Sugar", "Refined Wheat Flour (Maida)"],
      activeProfiles: ["General"],
    });

    // Diabetic: 90 - 28 (sugar HFSS) - 16 (top-3 direct sugar) - 14 (top-3 maida) + 10 (fiber) = 42
    expect(diabeticResult.cleanlinessScore).toBe(42);
    expect(diabeticResult.hfssHexagonWarnings[0]).toMatchObject({
      type: "HIGH IN TOTAL SUGAR",
      profileTriggered: "Diabetic",
    });
    expect(diabeticResult.cleanlinessScore!).toBeLessThan(generalResult.cleanlinessScore!);

    // Diabetic moderate sugar caution (>5g and <=10g -> -8)
    const cautionResult = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        total_sugar_g: 7,
      },
      rawIngredients: ["Roasted Chana"],
      activeProfiles: ["Diabetic"],
    });
    // 90 - 8 = 82
    expect(cautionResult.cleanlinessScore).toBe(82);
    expect(
      cautionResult.ruleAuditTrail.some((r) => r.rule.includes("Diabetic Caution"))
    ).toBe(true);
  });

  it("applies Low Sodium stricter threshold (>250mg -> -28 HFSS) and Blood Pressure prolonged-use risk", () => {
    const lowSodiumResult = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        sodium_mg: 320,
      },
      rawIngredients: ["Puffed Rice", "Rock Salt"],
      activeProfiles: ["Low Sodium"],
    });

    const generalResult = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        sodium_mg: 320,
      },
      rawIngredients: ["Puffed Rice", "Rock Salt"],
      activeProfiles: ["General"],
    });

    // Low Sodium: 90 - 28 = 62
    expect(lowSodiumResult.cleanlinessScore).toBe(62);
    expect(lowSodiumResult.hfssHexagonWarnings).toEqual([
      expect.objectContaining({
        type: "HIGH IN SALT / SODIUM",
        profileTriggered: "Low Sodium",
      }),
    ]);
    expect(
      lowSodiumResult.prolongedUseImpacts.some(
        (p) =>
          p.organSystem === "Blood Pressure & Kidneys" &&
          p.severity === "High Risk"
      )
    ).toBe(true);
    expect(generalResult.cleanlinessScore).toBe(90);
  });

  it("applies Gym / High Protein credit (+14 for >=10g protein) and stricter maida penalty (-14)", () => {
    const gymHighProtein = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        protein_g: 22,
      },
      rawIngredients: ["Whey Protein Isolate", "Cocoa"],
      activeProfiles: ["Gym / High Protein"],
    });

    // 90 + 14 = 104 -> clamped to 100
    expect(gymHighProtein.cleanlinessScore).toBe(100);
    expect(
      gymHighProtein.ruleAuditTrail.some(
        (r) => r.rule.includes("Gym / High Protein Boost") && r.pointsDelta === 14
      )
    ).toBe(true);

    const gymWithMaida = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        protein_g: 5,
      },
      rawIngredients: ["Maida", "Water"],
      activeProfiles: ["Gym / High Protein"],
    });
    // 90 - 14 = 76
    expect(gymWithMaida.cleanlinessScore).toBe(76);
  });

  it("applies Kids-Safe thresholds (sugar>10g, sodium>250mg, satFat>4.2g), unsafe additive penalties, and Child Focus prolonged impact", () => {
    const unsafeForKids = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        total_sugar_g: 11,
        sodium_mg: 260,
        saturated_fat_g: 4.5,
      },
      rawIngredients: [
        "Whole Oats",
        "Preservative (INS 211)", // moderate risk, kidsSafe: false -> -4 -4 = -8
        "Colour (INS 102)", // high risk, kidsSafe: false -> -8 -6 = -14
        "Flavour Enhancer (INS 627)", // low risk, kidsSafe: false -> -4
      ],
      activeProfiles: ["Kids-Safe"],
    });

    // 90 - 28 (sugar) - 28 (sodium) - 20 (sat fat) - 8 (211) - 14 (102) - 4 (627) = -12 -> clamped 0
    expect(unsafeForKids.cleanlinessScore).toBe(0);
    expect(unsafeForKids.hfssHexagonWarnings).toHaveLength(3);
    expect(
      unsafeForKids.prolongedUseImpacts.some(
        (p) =>
          p.organSystem === "Child Focus & Neuro-Behavior" &&
          p.severity === "High Risk"
      )
    ).toBe(true);

    const safeForKids = evaluateClinicalRules({
      nutritionPer100g: CLEAN_NUTRITION,
      rawIngredients: ["Whole Wheat Atta", "Cardamom"],
      activeProfiles: ["Kids-Safe"],
    });
    expect(safeForKids.cleanlinessScore).toBe(90);
    expect(
      safeForKids.prolongedUseImpacts.some(
        (p) =>
          p.organSystem === "Child Focus & Neuro-Behavior" &&
          p.severity === "Low / Safe"
      )
    ).toBe(true);
  });
});

describe("Top-3 Ingredient Alerts, Nested Ingredients, and Additive Interactions", () => {
  it("flags top-3 direct sugar, hidden sugar/syrup aliases, refined flour/maida, and palm oil (including nested ingredients)", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: CLEAN_NUTRITION,
      rawIngredients: [
        "Refined Wheat Flour (Maida)",
        "Chocolate Coating (Sugar, Maltodextrin, Palmolein)",
        "Water",
        "Liquid Glucose",
        "Brown Sugar",
      ],
      activeProfiles: ["General"],
    });

    expect(result.top3Alerts.map((a) => a.flagType)).toEqual(
      expect.arrayContaining([
        "refined_flour",
        "direct_sugar",
        "hidden_sugar",
        "palm_oil",
      ])
    );
    expect(result.directSugarsFound).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          canonicalType: "Added Sugar",
          rank: 2,
          isNested: true,
        }),
        expect.objectContaining({
          canonicalType: "Brown Sugar",
          rank: 5,
          isNested: false,
        }),
      ])
    );
    expect(result.hiddenSugarsFound).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          canonicalType: "Maltodextrin",
          rank: 2,
          isNested: true,
        }),
        expect.objectContaining({
          canonicalType: "Liquid Glucose",
          rank: 4,
          isNested: false,
        }),
      ])
    );
  });

  it("applies Benzoate + Vitamin C (INS 211 + INS 300) benzene caution penalty", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: CLEAN_NUTRITION,
      rawIngredients: ["Water", "Sodium Benzoate (INS 211)", "Ascorbic Acid (INS 300)"],
      activeProfiles: ["General"],
    });

    expect(
      result.ruleAuditTrail.some((r) => r.rule === "Benzoate + Vitamin C Benzene Caution")
    ).toBe(true);
    // 90 - 8 (INS 211 high risk) - 6 (benzoate + vit C) = 76
    expect(result.cleanlinessScore).toBe(76);
  });

  it("resolves decodedInsHintCodes when rawIngredients omits the code", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: CLEAN_NUTRITION,
      rawIngredients: ["Carbonated Water"],
      decodedInsHintCodes: ["INS 951"],
      activeProfiles: ["General"],
    });

    expect(result.matchedInsAdditives).toHaveLength(1);
    expect(result.matchedInsAdditives[0]).toMatchObject({
      code: "951",
      name: "Aspartame",
      riskTier: "high",
    });
  });
});

describe("Edge cases: empty ingredients, missing nutrition facts, extreme values, and malformed inputs", () => {
  it("returns Insufficient Label Data (front-only) when both nutrition and ingredients are empty", () => {
    const noClaims = evaluateClinicalRules({
      nutritionPer100g: EMPTY_NUTRITION,
      rawIngredients: [],
      activeProfiles: ["General"],
    });
    expect(noClaims.cleanlinessScore).toBeNull();
    expect(noClaims.isFrontOnlyEstimate).toBe(true);
    expect(noClaims.hasNoClaimsOrBackLabel).toBe(true);
    expect(noClaims.verdictLabel).toBe("Insufficient Label Data");
    expect(noClaims.recommendedConsumptionFrequency).toBe("Back Label Required");

    const withFrontClaims = evaluateClinicalRules({
      nutritionPer100g: EMPTY_NUTRITION,
      rawIngredients: ["   ", ""],
      activeProfiles: ["General"],
      frontClaims: ["100% Atta", "   "],
      hasFrontClaims: true,
    });
    expect(withFrontClaims.cleanlinessScore).toBeNull();
    expect(withFrontClaims.isFrontOnlyEstimate).toBe(true);
    expect(withFrontClaims.hasNoClaimsOrBackLabel).toBe(false);
    expect(withFrontClaims.frontClaims).toEqual(["100% Atta"]);
  });

  it("handles missing nutrition facts with ingredient-only fallback and logs 'Not listed' rows", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: EMPTY_NUTRITION,
      rawIngredients: ["Whole Rolled Oats", "Almonds"],
      activeProfiles: ["General"],
    });

    expect(result.isFrontOnlyEstimate).toBe(false);
    expect(result.cleanlinessScore).toBe(90);
    const notListedRows = result.ruleAuditTrail.filter((r) =>
      r.detail.includes("Not listed on Nutrition Facts table")
    );
    expect(notListedRows).toHaveLength(4);
    expect(result.prolongedUseImpacts[0]).toMatchObject({
      organSystem: "Metabolic & Blood Sugar",
      severity: "Low / Safe",
    });
  });

  it("falls back to added_sugar_g when total_sugar_g is null", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: {
        ...EMPTY_NUTRITION,
        added_sugar_g: 25,
      },
      rawIngredients: ["Water"],
      activeProfiles: ["General"],
    });

    expect(result.hfssHexagonWarnings).toEqual([
      expect.objectContaining({
        type: "HIGH IN TOTAL SUGAR",
        measuredValue: "25g/100g",
      }),
    ]);
  });

  it("clamps cleanlinessScore between 0 and 100 under extreme sodium/sugar/fat values", () => {
    const profiles: HealthProfile[] = [
      "General",
      "Diabetic",
      "Low Sodium",
      "Gym / High Protein",
      "Kids-Safe",
    ];
    const extremeLow = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 9999,
        total_sugar_g: 999,
        added_sugar_g: 999,
        saturated_fat_g: 500,
        sodium_mg: 99999,
        trans_fat_g: 50,
        protein_g: 0,
        fiber_g: 0,
      },
      rawIngredients: ["Sugar", "Maida", "Palm Oil", "INS 102", "INS 211", "INS 951"],
      activeProfiles: profiles,
    });
    expect(extremeLow.cleanlinessScore).toBe(0);

    const extremeHigh = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        protein_g: 80,
        fiber_g: 40,
      },
      rawIngredients: ["Pure Pea Protein Isolate"],
      activeProfiles: ["Gym / High Protein", "Diabetic"],
    });
    expect(extremeHigh.cleanlinessScore).toBe(100);
  });

  it("handles malformed inputs such as NaN/Infinity nutrition values and unbalanced parentheses gracefully", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: {
        calories: Number.NaN,
        total_sugar_g: Number.POSITIVE_INFINITY,
        added_sugar_g: null,
        saturated_fat_g: Number.NEGATIVE_INFINITY,
        sodium_mg: Number.NaN,
        trans_fat_g: null,
        protein_g: Number.NaN,
        fiber_g: Number.NaN,
      },
      rawIngredients: ["Wheat Flour (((unclosed, Sugar), )"],
      decodedInsHintCodes: ["", "not-a-code", "99999"],
      activeProfiles: [],
    });

    expect(result.isFrontOnlyEstimate).toBe(false);
    expect(result.cleanlinessScore).toBeTypeOf("number");
    expect(result.matchedInsAdditives).toHaveLength(0);
    expect(result.classifiedIngredients.length).toBeGreaterThanOrEqual(1);
  });
});

describe("Whole-food & intrinsic sugar clinical alignment (dry fruits, nuts, dates)", () => {
  it("scores plain unsalted almonds 95-100 with no HFSS triggers and no contradictory Blood Pressure warning", () => {
    const result = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 579,
        total_sugar_g: 4.4,
        added_sugar_g: 0,
        saturated_fat_g: 3.8,
        sodium_mg: 1,
        trans_fat_g: 0,
        protein_g: 21,
        fiber_g: 12.5,
      },
      rawIngredients: ["100% California Almonds"],
      activeProfiles: ["General"],
    });

    expect(result.cleanlinessScore).toBeGreaterThanOrEqual(95);
    expect(result.cleanlinessScore).toBeLessThanOrEqual(100);
    expect(result.verdictLabel).toBe("Clean Choice");
    expect(result.hfssHexagonWarnings).toHaveLength(0);
    expect(
      result.prolongedUseImpacts.some(
        (p) => p.organSystem === "Blood Pressure & Kidneys"
      )
    ).toBe(false);
    expect(result.recommendedConsumptionFrequency).toBe(
      "Suitable for Regular Intake"
    );
    expect(result.prolongedUseImpacts[0].safeConsumptionFrequency).toBe(
      "Low Risk — Watch Portion Size (20–30 g/day)"
    );
  });

  it("evaluates added_sugar_g for HFSS on dates/fruit-and-nut bars while keeping totalSugar active for Diabetic and glycemic notes", () => {
    const plainDatesGeneral = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 282,
        total_sugar_g: 63,
        added_sugar_g: 0,
        saturated_fat_g: 0.1,
        sodium_mg: 2,
        trans_fat_g: 0,
        protein_g: 2.5,
        fiber_g: 8,
      },
      rawIngredients: ["100% Medjool Dates"],
      activeProfiles: ["General"],
    });

    // 90 + 7 (fiber >= 6g) = 97; no HFSS deduction on intrinsic date sugars
    expect(plainDatesGeneral.cleanlinessScore).toBe(97);
    expect(plainDatesGeneral.hfssHexagonWarnings).toHaveLength(0);
    // Residual metabolic glycemic note is kept via totalSugar, downgraded to Low / Safe portion guidance
    const metabolicNote = plainDatesGeneral.prolongedUseImpacts.find(
      (p) => p.organSystem === "Metabolic & Blood Sugar"
    );
    expect(metabolicNote).toBeDefined();
    expect(metabolicNote?.severity).toBe("Low / Safe");
    expect(metabolicNote?.triggeredBy).toContain("Total Sugar 63g/100g");
    expect(metabolicNote?.safeConsumptionFrequency).toBe(
      "Low Risk — Watch Portion Size (20–30 g/day)"
    );

    // Diabetic profile still evaluates total_sugar_g strictly
    const plainDatesDiabetic = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 282,
        total_sugar_g: 63,
        added_sugar_g: 0,
        saturated_fat_g: 0.1,
        sodium_mg: 2,
        trans_fat_g: 0,
        protein_g: 2.5,
        fiber_g: 8,
      },
      rawIngredients: ["100% Medjool Dates"],
      activeProfiles: ["Diabetic"],
    });
    expect(plainDatesDiabetic.hfssHexagonWarnings).toEqual([
      expect.objectContaining({
        type: "HIGH IN TOTAL SUGAR",
        profileTriggered: "Diabetic",
      }),
    ]);
    expect(
      plainDatesDiabetic.prolongedUseImpacts.find(
        (p) => p.organSystem === "Metabolic & Blood Sugar"
      )?.severity
    ).toBe("High Risk");
  });

  it("enforces organ-impact sodium thresholds (>300mg General, >120mg Low Sodium) and suppresses standalone BP warning when score >= 85 with no HFSS/high-risk INS", () => {
    // 150mg sodium under Low Sodium (>120mg) with score 82 (< 85 due to Diabetic/satFat or no credits -> wait: 90 is >= 85!)
    // Use 150mg sodium + Diabetic sugar caution (7g -> -8 => score 82 < 85) to verify >120mg Low Sodium organ card fires
    const lowSodiumModerateScore = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        total_sugar_g: 7,
        sodium_mg: 150,
      },
      rawIngredients: ["Roasted Makhana"],
      activeProfiles: ["Low Sodium", "Diabetic"],
    });
    expect(lowSodiumModerateScore.cleanlinessScore).toBe(82);
    expect(
      lowSodiumModerateScore.prolongedUseImpacts.some(
        (p) => p.organSystem === "Blood Pressure & Kidneys"
      )
    ).toBe(true);

    // 350mg sodium on a high-protein clean snack (90 + 8 + 7 = 100 >= 85, no HFSS triggered):
    // standalone Blood Pressure warning is suppressed and downgraded to neutral portion guidance
    const cleanWithModerateSodium = evaluateClinicalRules({
      nutritionPer100g: {
        ...CLEAN_NUTRITION,
        sodium_mg: 350,
        protein_g: 18,
        fiber_g: 9,
      },
      rawIngredients: ["Roasted Almonds", "Sea Salt"],
      activeProfiles: ["General"],
    });
    expect(cleanWithModerateSodium.cleanlinessScore).toBe(100);
    expect(cleanWithModerateSodium.hfssHexagonWarnings).toHaveLength(0);
    expect(
      cleanWithModerateSodium.prolongedUseImpacts.some(
        (p) => p.organSystem === "Blood Pressure & Kidneys"
      )
    ).toBe(false);
    expect(cleanWithModerateSodium.prolongedUseImpacts[0].safeConsumptionFrequency).toBe(
      "Low Risk — Watch Portion Size (20–30 g/day)"
    );
  });

  it("applies full HFSS deductions and High Risk organ warnings to salted or candied dry fruits (>600mg sodium or added sugar syrup)", () => {
    const heavilySaltedAlmonds = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 590,
        total_sugar_g: 4,
        added_sugar_g: 0,
        saturated_fat_g: 4,
        sodium_mg: 780,
        trans_fat_g: 0,
        protein_g: 20,
        fiber_g: 11,
      },
      rawIngredients: ["Almonds", "Edible Common Salt"],
      activeProfiles: ["General"],
    });

    // 90 - 20 (sodium HFSS) + 8 (protein) + 7 (fiber) = 85, HFSS triggered -> full warning
    expect(heavilySaltedAlmonds.hfssHexagonWarnings).toEqual([
      expect.objectContaining({ type: "HIGH IN SALT / SODIUM" }),
    ]);
    const bpImpact = heavilySaltedAlmonds.prolongedUseImpacts.find(
      (p) => p.organSystem === "Blood Pressure & Kidneys"
    );
    expect(bpImpact).toBeDefined();
    expect(bpImpact?.severity).toBe("High Risk");

    const candiedDryFruits = evaluateClinicalRules({
      nutritionPer100g: {
        calories: 440,
        total_sugar_g: 48,
        added_sugar_g: 34,
        saturated_fat_g: 2,
        sodium_mg: 40,
        trans_fat_g: 0,
        protein_g: 4,
        fiber_g: 3,
      },
      rawIngredients: ["Cashews", "Sugar", "Liquid Glucose"],
      activeProfiles: ["General"],
    });

    // Triggers HFSS sugar (-22), top-3 sugar (-12), top-3 hidden sugar (-12), hidden sugar alias (-4) = 40
    expect(candiedDryFruits.cleanlinessScore).toBeLessThan(70);
    expect(candiedDryFruits.hfssHexagonWarnings).toEqual([
      expect.objectContaining({ type: "HIGH IN TOTAL SUGAR" }),
    ]);
    expect(candiedDryFruits.top3Alerts.length).toBeGreaterThanOrEqual(2);
    expect(
      candiedDryFruits.prolongedUseImpacts.find(
        (p) => p.organSystem === "Metabolic & Blood Sugar"
      )?.severity
    ).toBe("High Risk");
  });
});
