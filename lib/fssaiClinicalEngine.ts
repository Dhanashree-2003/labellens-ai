import type { HealthProfile } from "@/lib/i18n";

export type AdditiveRiskTier = "high" | "moderate" | "low";

export interface FssaiAdditiveEntry {
  code: string;
  name: string;
  category: string;
  riskTier: AdditiveRiskTier;
  kidsSafe: boolean;
  regulatoryNote: string;
  aliases: string[];
}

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

export type HfssWarningType =
  | "HIGH IN TOTAL SUGAR"
  | "HIGH IN SATURATED FAT"
  | "HIGH IN SALT / SODIUM";

export interface HfssHexagonWarning {
  type: HfssWarningType;
  measuredValue: string;
  thresholdValue: string;
  profileTriggered: string;
}

export interface MatchedInsAdditive {
  code: string;
  name: string;
  category: string;
  riskTier: AdditiveRiskTier;
  kidsSafe: boolean;
  regulatoryNote: string;
  matchedIn: string;
}

export interface DetectedSugarItem {
  ingredient: string;
  canonicalType: string;
  rank: number;
  isNested: boolean;
}

export interface Top3IngredientAlert {
  position: 1 | 2 | 3;
  ingredient: string;
  flagType: "direct_sugar" | "hidden_sugar" | "refined_flour" | "palm_oil";
  reason: string;
}

export interface ClassifiedIngredient {
  rank: number;
  ingredient: string;
  roles: string[];
  primaryRole: string;
}

export interface ClinicalRuleAuditRow {
  rule: string;
  detail: string;
  pointsDelta: number;
  category:
    | "baseline"
    | "hfss"
    | "ingredient"
    | "additive"
    | "nutrition_credit";
}

export type ProlongedOrganSystem =
  | "Metabolic & Blood Sugar"
  | "Heart & Cholesterol"
  | "Gut Microbiome & Digestion"
  | "Blood Pressure & Kidneys"
  | "Child Focus & Neuro-Behavior";

export type ProlongedImpactSeverity =
  | "High Risk"
  | "Moderate Risk"
  | "Low / Safe";

export interface ProlongedUseImpact {
  organSystem: ProlongedOrganSystem;
  severity: ProlongedImpactSeverity;
  triggeredBy: string[];
  shortTermEffect: string;
  longTermImpact: string;
  safeConsumptionFrequency: string;
}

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

export const FSSAI_INS_DATABASE: Record<string, FssaiAdditiveEntry> = {
  // 1. Colours (INS 100–171)
  "100": {
    code: "100",
    name: "Curcumin (Turmeric)",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural yellow pigment derived from turmeric; permitted under FSSAI within GMP limits.",
    aliases: ["curcumin", "turmeric extract", "haldi extract"],
  },
  "101": {
    code: "101",
    name: "Riboflavin",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Vitamin B2 used as a natural yellow food colour; generally recognized as safe.",
    aliases: ["riboflavin", "vitamin b2", "lactoflavin", "101(i)", "101(ii)"],
  },
  "102": {
    code: "102",
    name: "Tartrazine",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II & Southampton Six warning: synthetic azo dye; may adversely affect activity and attention in children and trigger sensitivity in aspirin-intolerant individuals.",
    aliases: ["tartrazine", "fd&c yellow 5", "yellow 5", "acid yellow 23"],
  },
  "104": {
    code: "104",
    name: "Quinoline Yellow WS",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II & Southampton Six colour: synthetic coal-tar dye associated with hyperactivity concerns in children; restricted maximum levels in India.",
    aliases: ["quinoline yellow", "quinoline yellow ws", "food yellow 13"],
  },
  "110": {
    code: "110",
    name: "Sunset Yellow FCF",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II & Southampton Six warning: synthetic azo dye; may adversely affect activity and attention in children.",
    aliases: ["sunset yellow", "sunset yellow fcf", "fd&c yellow 6", "yellow 6"],
  },
  "120": {
    code: "120",
    name: "Cochineal / Carmine",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Insect-derived red pigment (non-vegetarian source in India); can cause rare IgE-mediated allergic reactions.",
    aliases: ["cochineal", "carmine", "carminic acid"],
  },
  "122": {
    code: "122",
    name: "Carmoisine / Azorubine",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II & Southampton Six warning: synthetic azo dye; may adversely affect activity and attention in children.",
    aliases: ["carmoisine", "azorubine", "food red 3"],
  },
  "124": {
    code: "124",
    name: "Ponceau 4R",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II & Southampton Six warning: synthetic azo dye; may adversely affect activity and attention in children.",
    aliases: ["ponceau 4r", "cochineal red a", "food red 7"],
  },
  "127": {
    code: "127",
    name: "Erythrosine",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Iodine-containing synthetic xanthene dye; tightly restricted under FSSAI due to thyroid and neurobehavioral concerns.",
    aliases: ["erythrosine", "fd&c red 3", "red 3"],
  },
  "129": {
    code: "129",
    name: "Allura Red AC",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II & Southampton Six warning: synthetic azo dye; may adversely affect activity and attention in children.",
    aliases: ["allura red", "allura red ac", "fd&c red 40", "red 40"],
  },
  "132": {
    code: "132",
    name: "Indigo Carmine",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic indigoid blue colour; permitted in select categories under FSSAI with upper limits.",
    aliases: ["indigo carmine", "indigotine", "fd&c blue 2", "blue 2"],
  },
  "133": {
    code: "133",
    name: "Brilliant Blue FCF",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic triarylmethane dye; permitted in Indian confectionery/beverages within statutory limits, avoid excess in children.",
    aliases: ["brilliant blue", "brilliant blue fcf", "fd&c blue 1", "blue 1"],
  },
  "140": {
    code: "140",
    name: "Chlorophylls",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural green plant pigment permitted under FSSAI Good Manufacturing Practices.",
    aliases: ["chlorophyll", "chlorophylls"],
  },
  "141": {
    code: "141",
    name: "Copper Chlorophyllins",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Copper-stabilized chlorophyll colour; generally low concern within FSSAI limits.",
    aliases: [
      "copper chlorophyll",
      "copper chlorophyllin",
      "copper chlorophyllins",
      "141(i)",
      "141(ii)",
    ],
  },
  "143": {
    code: "143",
    name: "Fast Green FCF",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic coal-tar green dye; restricted in several jurisdictions and unsuitable for frequent child intake.",
    aliases: ["fast green", "fast green fcf", "fd&c green 3", "green 3"],
  },
  "150a": {
    code: "150a",
    name: "Plain Caramel",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Class I caramel colour made by heating carbohydrates without ammonium/sulphite reagents.",
    aliases: ["plain caramel", "caramel i", "class i caramel"],
  },
  "150b": {
    code: "150b",
    name: "Caustic Sulphite Caramel",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Class II caramel colour processed with sulphites; sulphite-sensitive individuals should monitor intake.",
    aliases: ["caustic sulphite caramel", "caustic sulfite caramel", "caramel ii"],
  },
  "150c": {
    code: "150c",
    name: "Ammonia Caramel",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Class III caramel colour processed with ammonia compounds; regulated under FSSAI for 4-MEI / THI limits.",
    aliases: ["ammonia caramel", "caramel iii"],
  },
  "150d": {
    code: "150d",
    name: "Sulphite Ammonia Caramel",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Class IV caramel colour common in colas and sauces; strictly capped for 4-methylimidazole (4-MEI) and sulphites.",
    aliases: [
      "sulphite ammonia caramel",
      "sulfite ammonia caramel",
      "caramel iv",
      "caramel colour iv",
    ],
  },
  "153": {
    code: "153",
    name: "Vegetable Carbon",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Food-grade charcoal pigment from plant sources; permitted within FSSAI PAH purity specifications.",
    aliases: ["vegetable carbon", "carbon black", "activated charcoal colour"],
  },
  "155": {
    code: "155",
    name: "Chocolate Brown HT",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic azo brown dye; avoid in children and aspirin-sensitive individuals.",
    aliases: ["chocolate brown ht", "brown ht", "food brown 3"],
  },
  "160a": {
    code: "160a",
    name: "Beta-Carotene",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Provitamin A carotenoid pigment; safe natural/nature-identical orange-yellow colour.",
    aliases: ["beta-carotene", "beta carotene", "betacarotene", "160a(i)", "160a(ii)"],
  },
  "160b": {
    code: "160b",
    name: "Annatto Extracts",
    category: "Colour",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Natural seed pigment (bixin/norbixin); permitted in FSSAI dairy/snacks, occasionally linked to hypersensitivity in children.",
    aliases: ["annatto", "annatto extract", "annatto extracts", "bixin", "norbixin"],
  },
  "160c": {
    code: "160c",
    name: "Paprika Oleoresin",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural red-orange extract from capsicum/paprika; widely permitted under FSSAI GMP.",
    aliases: ["paprika oleoresin", "paprika extract", "capsanthin"],
  },
  "160d": {
    code: "160d",
    name: "Lycopene",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural red carotenoid found in tomatoes; safe dietary antioxidant pigment.",
    aliases: ["lycopene"],
  },
  "161b": {
    code: "161b",
    name: "Lutein",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural plant xanthophyll pigment (marigold/leafy greens); safe eye-supporting carotenoid.",
    aliases: ["lutein", "tagetes extract"],
  },
  "162": {
    code: "162",
    name: "Beet Red",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural betanin pigment from beetroot; clean-label alternative to synthetic red dyes.",
    aliases: ["beet red", "beetroot red", "betanin"],
  },
  "163": {
    code: "163",
    name: "Anthocyanins",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural flavonoid pigments from berries, grapes, and purple cabbage; low concern.",
    aliases: ["anthocyanin", "anthocyanins", "grape skin extract"],
  },
  "170": {
    code: "170",
    name: "Calcium Carbonate",
    category: "Colour",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Mineral chalk/calcium salt used as surface colour, anti-caking agent, or calcium fortificant.",
    aliases: ["calcium carbonate", "170(i)"],
  },
  "171": {
    code: "171",
    name: "Titanium Dioxide",
    category: "Colour",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "White mineral whitening pigment; banned as a food additive in the EU due to nanoparticle genotoxicity concerns while restricted/monitored elsewhere.",
    aliases: ["titanium dioxide", "tio2"],
  },

  // 2. Preservatives (INS 200–282)
  "200": {
    code: "200",
    name: "Sorbic Acid",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Antimicrobial preservative regulated under FSSAI; generally low toxicity but indicates ultra-processed shelf-life extension.",
    aliases: ["sorbic acid"],
  },
  "202": {
    code: "202",
    name: "Potassium Sorbate",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Widely used mould/yeast inhibitor under FSSAI; lower concern than benzoates, though marks processed foods.",
    aliases: ["potassium sorbate"],
  },
  "203": {
    code: "203",
    name: "Calcium Sorbate",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Sorbate salt preservative regulated under FSSAI maximum permitted levels.",
    aliases: ["calcium sorbate"],
  },
  "210": {
    code: "210",
    name: "Benzoic Acid",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic antimicrobial preservative; avoid in children and in acidic drinks containing Vitamin C (INS 300) due to benzene formation risk.",
    aliases: ["benzoic acid"],
  },
  "211": {
    code: "211",
    name: "Sodium Benzoate",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI & benzene caution: can react with Ascorbic Acid (INS 300 / Vitamin C) under heat/light to form trace benzene; also linked to child hyperactivity when paired with artificial dyes.",
    aliases: ["sodium benzoate", "benzoate of soda"],
  },
  "212": {
    code: "212",
    name: "Potassium Benzoate",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Benzoate preservative with similar caution to Sodium Benzoate (INS 211) when combined with Vitamin C (INS 300).",
    aliases: ["potassium benzoate"],
  },
  "220": {
    code: "220",
    name: "Sulphur Dioxide",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI mandatory allergen/sulphite declaration when >=10 mg/kg; can trigger bronchospasm in asthmatics and sensitive children.",
    aliases: ["sulphur dioxide", "sulfur dioxide", "so2", "sulphites"],
  },
  "221": {
    code: "221",
    name: "Sodium Sulphite",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Sulphite preservative requiring FSSAI allergen declaration above 10 mg/kg; avoid in asthma/sulphite sensitivity.",
    aliases: ["sodium sulphite", "sodium sulfite"],
  },
  "223": {
    code: "223",
    name: "Sodium Metabisulphite",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Strong sulphiting agent; mandatory FSSAI sulphite allergen declaration >=10 mg/kg, can trigger asthma or allergic reactions.",
    aliases: ["sodium metabisulphite", "sodium metabisulfite", "smbs"],
  },
  "224": {
    code: "224",
    name: "Potassium Metabisulphite",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Sulphiting preservative; mandatory FSSAI sulphite allergen declaration >=10 mg/kg.",
    aliases: ["potassium metabisulphite", "potassium metabisulfite", "kms"],
  },
  "234": {
    code: "234",
    name: "Nisin",
    category: "Preservative",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural antimicrobial bacteriocin peptide used in cheese/dairy; digested as a peptide in the gut.",
    aliases: ["nisin"],
  },
  "235": {
    code: "235",
    name: "Natamycin",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Antifungal surface preservative permitted for cheese rinds and processed meats under FSSAI.",
    aliases: ["natamycin", "pimaricin"],
  },
  "249": {
    code: "249",
    name: "Potassium Nitrite",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Curing agent in processed meats; can form carcinogenic nitrosamines at high cooking temperatures. Avoid in children.",
    aliases: ["potassium nitrite"],
  },
  "250": {
    code: "250",
    name: "Sodium Nitrite",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Processed meat curing preservative (IARC Group 1 processed meat risk via nitrosamine formation); strictly capped under FSSAI and unsafe for frequent child intake.",
    aliases: ["sodium nitrite"],
  },
  "251": {
    code: "251",
    name: "Sodium Nitrate",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Nitrate curing salt in processed meats; converts to nitrite in vivo with nitrosamine risk.",
    aliases: ["sodium nitrate"],
  },
  "252": {
    code: "252",
    name: "Potassium Nitrate",
    category: "Preservative",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Saltpetre curing preservative in processed meats; carries nitrosamine formation concerns.",
    aliases: ["potassium nitrate", "saltpetre"],
  },
  "260": {
    code: "260",
    name: "Acetic Acid",
    category: "Preservative",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Vinegar acid used as preservative and acidity regulator; safe within normal culinary levels.",
    aliases: ["acetic acid", "glacial acetic acid", "vinegar acid"],
  },
  "262": {
    code: "262",
    name: "Sodium Diacetate",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Acetic acid salt used for flavouring (salt & vinegar snacks) and mould inhibition; adds minor sodium.",
    aliases: ["sodium diacetate", "sodium acetate", "262(i)", "262(ii)"],
  },
  "270": {
    code: "270",
    name: "Lactic Acid",
    category: "Preservative",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Naturally occurring fermentation acid used as mild preservative and acidulant.",
    aliases: ["lactic acid"],
  },
  "280": {
    code: "280",
    name: "Propionic Acid",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Bakery anti-mould preservative regulated under FSSAI; mild concern at high processed-bread intakes.",
    aliases: ["propionic acid"],
  },
  "281": {
    code: "281",
    name: "Sodium Propionate",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Bakery anti-mould preservative contributing sodium; regulated under FSSAI.",
    aliases: ["sodium propionate"],
  },
  "282": {
    code: "282",
    name: "Calcium Propionate",
    category: "Preservative",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Common packaged bread mould inhibitor permitted under FSSAI; high intake occasionally linked to mild irritability in sensitive kids.",
    aliases: ["calcium propionate"],
  },

  // 3. Antioxidants & Acidity Regulators (INS 296–385)
  "296": {
    code: "296",
    name: "Malic Acid",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural fruit acid (apples) used for tartness; safe under FSSAI GMP.",
    aliases: ["malic acid"],
  },
  "297": {
    code: "297",
    name: "Fumaric Acid",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Dry acidulant used in beverage mixes and baked goods; safe within FSSAI limits.",
    aliases: ["fumaric acid"],
  },
  "300": {
    code: "300",
    name: "Ascorbic Acid (Vitamin C)",
    category: "Antioxidant",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Essential Vitamin C antioxidant; safe on its own, though check label if paired with Sodium Benzoate (INS 211) in acidic drinks.",
    aliases: ["ascorbic acid", "vitamin c", "l-ascorbic acid"],
  },
  "301": {
    code: "301",
    name: "Sodium Ascorbate",
    category: "Antioxidant",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Buffered Vitamin C salt used as antioxidant; contributes minor sodium.",
    aliases: ["sodium ascorbate"],
  },
  "304": {
    code: "304",
    name: "Ascorbyl Palmitate",
    category: "Antioxidant",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Fat-soluble ester of Vitamin C protecting oils from rancidity; low concern.",
    aliases: ["ascorbyl palmitate", "ascoryl palmitate", "vitamin c ester"],
  },
  "306": {
    code: "306",
    name: "Tocopherols (Vitamin E)",
    category: "Antioxidant",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural mixed Vitamin E antioxidants preventing oil oxidation; clean-label antioxidant.",
    aliases: ["tocopherol", "tocopherols", "mixed tocopherols", "vitamin e"],
  },
  "307": {
    code: "307",
    name: "Alpha-Tocopherol",
    category: "Antioxidant",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Active form of Vitamin E antioxidant; safe under FSSAI limits.",
    aliases: ["alpha-tocopherol", "alpha tocopherol", "dl-alpha-tocopherol"],
  },
  "310": {
    code: "310",
    name: "Propyl Gallate",
    category: "Antioxidant",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic phenolic oil antioxidant; avoid frequent exposure due to endocrine and allergen sensitivity concerns.",
    aliases: ["propyl gallate"],
  },
  "319": {
    code: "319",
    name: "TBHQ (Tertiary Butylhydroquinone)",
    category: "Antioxidant",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Petroleum-derived synthetic antioxidant common in fried namkeen, noodles, and palm-oil snacks; capped strictly at 200 mg/kg under FSSAI, avoid regular intake.",
    aliases: ["tbhq", "tertiary butylhydroquinone", "tert-butylhydroquinone"],
  },
  "320": {
    code: "320",
    name: "BHA (Butylated Hydroxyanisole)",
    category: "Antioxidant",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic antioxidant flagged as a possible human carcinogen (IARC Group 2B) and endocrine disruptor; avoid especially in kids' snacks.",
    aliases: ["bha", "butylated hydroxyanisole"],
  },
  "321": {
    code: "321",
    name: "BHT (Butylated Hydroxytoluene)",
    category: "Antioxidant",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic antioxidant with hepatic/endocrine concerns at high doses; avoid ultra-processed foods relying on BHT.",
    aliases: ["bht", "butylated hydroxytoluene"],
  },
  "322": {
    code: "322",
    name: "Lecithin (Soy/Sunflower)",
    category: "Emulsifier",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Phospholipid emulsifier; safe for most people, though soy-derived lecithin requires FSSAI soy allergen awareness.",
    aliases: ["lecithin", "soy lecithin", "soya lecithin", "sunflower lecithin", "322(i)"],
  },
  "325": {
    code: "325",
    name: "Sodium Lactate",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Humectant and acidity regulator derived from lactic acid; adds minor sodium.",
    aliases: ["sodium lactate"],
  },
  "330": {
    code: "330",
    name: "Citric Acid",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Common citrus acidulant and natural preservative; safe within FSSAI GMP.",
    aliases: ["citric acid"],
  },
  "331": {
    code: "331",
    name: "Sodium Citrates",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Buffering citrate salt; low concern, contributes modest sodium.",
    aliases: ["sodium citrate", "sodium citrates", "trisodium citrate", "331(iii)"],
  },
  "332": {
    code: "332",
    name: "Potassium Citrates",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Potassium buffering salt; generally safe unless on strict medical potassium restriction.",
    aliases: ["potassium citrate", "potassium citrates", "332(ii)"],
  },
  "334": {
    code: "334",
    name: "Tartaric Acid",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural acid found in tamarind and grapes; safe food acidulant.",
    aliases: ["tartaric acid", "l-tartaric acid"],
  },
  "338": {
    code: "338",
    name: "Phosphoric Acid",
    category: "Acidity Regulator",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Acidifier common in dark colas; excess phosphate intake disrupts calcium-phosphorus balance, bone mineral density, and kidney load.",
    aliases: ["phosphoric acid", "orthophosphoric acid"],
  },
  "339": {
    code: "339",
    name: "Sodium Phosphates",
    category: "Acidity Regulator",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Phosphate-based emulsifier/acidity regulator adding hidden sodium and inorganic phosphorus; limit in Low Sodium, renal, and Kids-Safe diets.",
    aliases: [
      "sodium phosphate",
      "sodium phosphates",
      "monosodium phosphate",
      "disodium phosphate",
      "trisodium phosphate",
      "339(i)",
      "339(ii)",
      "339(iii)",
    ],
  },
  "340": {
    code: "340",
    name: "Potassium Phosphates",
    category: "Acidity Regulator",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Inorganic phosphate stabilizer in coffee creamers and processed dairy; excess inorganic phosphate stresses mineral balance.",
    aliases: [
      "potassium phosphate",
      "potassium phosphates",
      "dipotassium phosphate",
      "340(ii)",
    ],
  },
  "341": {
    code: "341",
    name: "Calcium Phosphates",
    category: "Acidity Regulator",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Mineral leavening and anti-caking phosphate salt; lower concern than sodium phosphates.",
    aliases: [
      "calcium phosphate",
      "calcium phosphates",
      "tricalcium phosphate",
      "monocalcium phosphate",
      "341(i)",
      "341(iii)",
    ],
  },
  "385": {
    code: "385",
    name: "Calcium Disodium EDTA",
    category: "Antioxidant",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic chelating preservative protecting colour/flavour in sauces and dressings; tightly capped under FSSAI.",
    aliases: ["calcium disodium edta", "edta", "calcium disodium ethylenediaminetetraacetate"],
  },

  // 4. Thickeners, Stabilisers & Emulsifiers (INS 400–491)
  "401": {
    code: "401",
    name: "Sodium Alginate",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Brown-seaweed polysaccharide thickener; safe soluble fibre source, adds minor sodium.",
    aliases: ["sodium alginate", "alginate"],
  },
  "406": {
    code: "406",
    name: "Agar",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Plant-based seaweed gelling agent (vegetarian gelatin substitute); safe.",
    aliases: ["agar", "agar-agar", "china grass"],
  },
  "407": {
    code: "407",
    name: "Carrageenan",
    category: "Thickener & Stabiliser",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Red-seaweed gum thickener common in flavoured milks and desserts; linked in some studies to gut inflammation in sensitive individuals.",
    aliases: ["carrageenan", "irish moss extract"],
  },
  "410": {
    code: "410",
    name: "Locust Bean Gum",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural carob-seed soluble fibre thickener; safe within FSSAI GMP.",
    aliases: ["locust bean gum", "carob bean gum"],
  },
  "412": {
    code: "412",
    name: "Guar Gum",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural legume-derived soluble fibre thickener widely grown in India; safe.",
    aliases: ["guar gum", "guaran"],
  },
  "414": {
    code: "414",
    name: "Gum Arabic (Acacia)",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural tree-sap prebiotic fibre stabiliser; safe under FSSAI GMP.",
    aliases: ["gum arabic", "acacia gum", "gum acacia"],
  },
  "415": {
    code: "415",
    name: "Xanthan Gum",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Fermentation-derived polysaccharide thickener; generally safe, mild bloating only at high intake.",
    aliases: ["xanthan gum", "xanthan"],
  },
  "420": {
    code: "420",
    name: "Sorbitol",
    category: "Sweetener",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II laxative warning: sugar alcohol polyol; labels exceeding 10% polyols must warn that excessive consumption may have laxative effects.",
    aliases: ["sorbitol", "sorbitol syrup", "420(i)", "420(ii)"],
  },
  "422": {
    code: "422",
    name: "Glycerol / Glycerin",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Plant-derived humectant keeping baked goods moist; low concern within normal levels.",
    aliases: ["glycerol", "glycerin", "glycerine", "vegetable glycerin"],
  },
  "440": {
    code: "440",
    name: "Pectins",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural fruit-derived soluble fibre gelling agent; safe clean-label thickener.",
    aliases: ["pectin", "pectins", "fruit pectin"],
  },
  "450": {
    code: "450",
    name: "Diphosphates",
    category: "Thickener & Stabiliser",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Inorganic pyrophosphate leavening/emulsifying salts (e.g. SAPP); adds inorganic phosphate and sodium.",
    aliases: [
      "diphosphate",
      "diphosphates",
      "pyrophosphate",
      "sodium acid pyrophosphate",
      "450(i)",
      "450(iii)",
    ],
  },
  "451": {
    code: "451",
    name: "Triphosphates",
    category: "Thickener & Stabiliser",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Inorganic polyphosphate water-binding additive; excess inorganic phosphates burden renal and cardiovascular health.",
    aliases: ["triphosphate", "triphosphates", "sodium tripolyphosphate", "451(i)"],
  },
  "452": {
    code: "452",
    name: "Polyphosphates",
    category: "Thickener & Stabiliser",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic phosphate stabilisers used in processed meats, noodles, and cheese; avoid excessive inorganic phosphate intake.",
    aliases: ["polyphosphate", "polyphosphates", "sodium hexametaphosphate", "452(i)"],
  },
  "460": {
    code: "460",
    name: "Cellulose",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Insoluble plant dietary fibre used as anti-caking agent and bulking thickener; safe.",
    aliases: [
      "cellulose",
      "microcrystalline cellulose",
      "powdered cellulose",
      "460(i)",
      "460(ii)",
    ],
  },
  "464": {
    code: "464",
    name: "Hydroxypropyl Methylcellulose",
    category: "Thickener & Stabiliser",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Modified plant-cellulose thickener and vegan capsule/glaze binder; low concern.",
    aliases: ["hydroxypropyl methylcellulose", "hpmc", "hypromellose"],
  },
  "466": {
    code: "466",
    name: "Carboxymethyl Cellulose (CMC)",
    category: "Thickener & Stabiliser",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic cellulose gum thickener; recent gut-microbiome research suggests heavy CMC intake may irritate intestinal mucus layers.",
    aliases: [
      "carboxymethyl cellulose",
      "carboxymethylcellulose",
      "sodium carboxymethyl cellulose",
      "cellulose gum",
      "cmc",
    ],
  },
  "471": {
    code: "471",
    name: "Mono- and Diglycerides of Fatty Acids",
    category: "Emulsifier",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Ultra-processed fat-based emulsifier; verify vegetarian/plant-oil origin and avoid if derived from partially hydrogenated palm fats.",
    aliases: [
      "mono- and diglycerides",
      "mono and diglycerides",
      "mono- & diglycerides",
      "monoglycerides",
      "diglycerides",
    ],
  },
  "472e": {
    code: "472e",
    name: "DATEM",
    category: "Emulsifier",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Synthetic bakery dough-conditioning emulsifier (diacetyl tartaric acid esters); marker of ultra-processed industrial bread.",
    aliases: [
      "datem",
      "diacetyl tartaric acid esters of mono- and diglycerides",
      "diacetyltartaric acid esters",
    ],
  },
  "476": {
    code: "476",
    name: "Polyglycerol Polyricinoleate (PGPR)",
    category: "Emulsifier",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Castor-oil-derived viscosity reducer commonly replacing cocoa butter in compound chocolates; capped under FSSAI.",
    aliases: ["pgpr", "polyglycerol polyricinoleate"],
  },
  "481": {
    code: "481",
    name: "Sodium Stearoyl-2-Lactylate (SSL)",
    category: "Emulsifier",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Industrial bakery emulsifier/softener; adds minor sodium and indicates ultra-processed baked goods.",
    aliases: [
      "sodium stearoyl-2-lactylate",
      "sodium stearoyl lactylate",
      "ssl",
      "481(i)",
    ],
  },
  "491": {
    code: "491",
    name: "Sorbitan Monostearate",
    category: "Emulsifier",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Synthetic fat-based emulsifier used in icings, chocolates, and yeast; regulated under FSSAI.",
    aliases: ["sorbitan monostearate", "span 60"],
  },

  // 5. Raising Agents, Anti-Caking & Flavour Enhancers (INS 500–635)
  "500": {
    code: "500",
    name: "Sodium Bicarbonate (Baking Soda)",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Standard baking soda / sodium carbonate leavening agent; safe, though contributes sodium.",
    aliases: [
      "sodium bicarbonate",
      "baking soda",
      "sodium carbonate",
      "500(i)",
      "500(ii)",
      "500(iii)",
    ],
  },
  "501": {
    code: "501",
    name: "Potassium Carbonate",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Alkaline leavening and cocoa-processing salt; safe within FSSAI GMP.",
    aliases: ["potassium carbonate", "potassium bicarbonate", "501(i)", "501(ii)"],
  },
  "503": {
    code: "503",
    name: "Ammonium Bicarbonate",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Traditional biscuit leavening agent that evaporates during baking; safe at trace residues.",
    aliases: [
      "ammonium bicarbonate",
      "ammonium carbonate",
      "503(i)",
      "503(ii)",
    ],
  },
  "504": {
    code: "504",
    name: "Magnesium Carbonate",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Mineral anti-caking agent keeping table salt and powders free-flowing; safe.",
    aliases: ["magnesium carbonate", "504(i)"],
  },
  "508": {
    code: "508",
    name: "Potassium Chloride",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Low-sodium salt replacer and mineral gelling aid; safe for healthy kidneys.",
    aliases: ["potassium chloride"],
  },
  "509": {
    code: "509",
    name: "Calcium Chloride",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Firming salt used in paneer, canned vegetables, and pickles; safe.",
    aliases: ["calcium chloride"],
  },
  "551": {
    code: "551",
    name: "Silicon Dioxide",
    category: "Raising & Anti-Caking Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Mineral anti-caking agent in spice mixes and beverage powders; poorly absorbed and generally safe under FSSAI limits.",
    aliases: ["silicon dioxide", "amorphous silica", "silica"],
  },
  "553": {
    code: "553",
    name: "Talc / Magnesium Silicate",
    category: "Raising & Anti-Caking Agent",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Mineral anti-caking/glazing powder; must meet strict asbestos-free food-grade purity under FSSAI.",
    aliases: ["talc", "magnesium silicate", "553(i)", "553(iii)"],
  },
  "621": {
    code: "621",
    name: "Monosodium Glutamate (MSG)",
    category: "Flavour Enhancer",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II mandatory warning: 'NOT RECOMMENDED FOR INFANTS BELOW 12 MONTHS AND PREGNANT WOMEN'. Adds sodium and intense umami stimulation.",
    aliases: ["monosodium glutamate", "msg", "ajinomoto", "glutamate"],
  },
  "627": {
    code: "627",
    name: "Disodium Guanylate",
    category: "Flavour Enhancer",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Purine-based umami flavour enhancer frequently paired with MSG/631 in savoury snacks; avoid in gout/uric acid sensitivity and infants.",
    aliases: ["disodium guanylate", "sodium guanylate", "5'-guanylate"],
  },
  "631": {
    code: "631",
    name: "Disodium Inosinate",
    category: "Flavour Enhancer",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Purine-based umami flavour enhancer common in instant noodles and chips; check vegetarian origin and limit in gout/kids.",
    aliases: ["disodium inosinate", "sodium inosinate", "5'-inosinate"],
  },
  "635": {
    code: "635",
    name: "Disodium 5'-Ribonucleotides",
    category: "Flavour Enhancer",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Combined 627+631 umami booster amplifying savoury palatability in ultra-processed snacks; avoid in gout and young children.",
    aliases: [
      "disodium 5'-ribonucleotides",
      "disodium 5-ribonucleotides",
      "disodium ribonucleotides",
      "ribonucleotides",
    ],
  },

  // 6. Sweeteners & Glazing/Improver Agents (INS 900–1520)
  "900a": {
    code: "900a",
    name: "Polydimethylsiloxane",
    category: "Glazing & Flour Treatment Agent",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Silicone-based anti-foaming agent used in industrial frying oils and beverages; strictly capped at 10 mg/kg under FSSAI.",
    aliases: ["polydimethylsiloxane", "dimethylpolysiloxane", "pdms", "900"],
  },
  "903": {
    code: "903",
    name: "Carnauba Wax",
    category: "Glazing & Flour Treatment Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Natural palm-leaf wax glazing agent on candies and fruits; passes through undigested.",
    aliases: ["carnauba wax"],
  },
  "904": {
    code: "904",
    name: "Shellac",
    category: "Glazing & Flour Treatment Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Resin glaze secreted by lac insects (non-vegan, check Indian veg/non-veg status); indigestible.",
    aliases: ["shellac", "confectioner's glaze"],
  },
  "928": {
    code: "928",
    name: "Benzoyl Peroxide",
    category: "Glazing & Flour Treatment Agent",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Chemical flour-bleaching agent banned in the EU and China; avoid bleached flours.",
    aliases: ["benzoyl peroxide"],
  },
  "950": {
    code: "950",
    name: "Acesulfame Potassium",
    category: "Sweetener",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II artificial sweetener: must declare tabletop/blend sweetener warning; zero-calorie synthetic sweetener unsuitable for children.",
    aliases: ["acesulfame potassium", "acesulfame k", "ace-k", "acesulfame"],
  },
  "951": {
    code: "951",
    name: "Aspartame",
    category: "Sweetener",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II mandatory PKU warning: 'CONTAINS PHENYLALANINE; NOT RECOMMENDED FOR PHENYLKETONURICS OR CHILDREN'. IARC Group 2B possible carcinogen.",
    aliases: ["aspartame", "nutrasweet"],
  },
  "952": {
    code: "952",
    name: "Cyclamates",
    category: "Sweetener",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "Artificial sweetener banned in the US and tightly restricted under FSSAI; avoid in children and pregnancy.",
    aliases: ["cyclamate", "cyclamates", "sodium cyclamate", "952(iv)"],
  },
  "954": {
    code: "954",
    name: "Saccharin",
    category: "Sweetener",
    riskTier: "high",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II artificial sweetener warning required; synthetic sweetener not recommended for children or pregnant women.",
    aliases: ["saccharin", "sodium saccharin", "954(iv)"],
  },
  "955": {
    code: "955",
    name: "Sucralose",
    category: "Sweetener",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II artificial sweetener declaration required; chlorinated synthetic sweetener that should be avoided in children.",
    aliases: ["sucralose", "splenda"],
  },
  "960": {
    code: "960",
    name: "Steviol Glycosides (Stevia)",
    category: "Sweetener",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Plant-derived zero-calorie sweetener from Stevia rebaudiana leaves; cleaner sugar-free option within FSSAI ADI.",
    aliases: ["steviol glycosides", "stevia", "stevia extract", "reb a", "960a"],
  },
  "965": {
    code: "965",
    name: "Maltitol",
    category: "Sweetener",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "FSSAI Schedule II polyol warning (>10% may cause laxative effects); raises blood glucose moderately (~GI 35–52) unlike zero-GI sweeteners.",
    aliases: ["maltitol", "maltitol syrup", "965(i)", "965(ii)"],
  },
  "967": {
    code: "967",
    name: "Xylitol",
    category: "Sweetener",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Low-glycemic sugar alcohol friendly to dental health; FSSAI polyol laxative notice applies at >10%.",
    aliases: ["xylitol"],
  },
  "968": {
    code: "968",
    name: "Erythritol",
    category: "Sweetener",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Near-zero-calorie fermented polyol with minimal GI impact; well-tolerated in moderation (FSSAI >10% polyol notice applies).",
    aliases: ["erythritol"],
  },
  "1100": {
    code: "1100",
    name: "Alpha-Amylase",
    category: "Glazing & Flour Treatment Agent",
    riskTier: "low",
    kidsSafe: true,
    regulatoryNote:
      "Enzyme flour treatment agent breaking starch into sugars for bread rise; inactivated during baking.",
    aliases: ["alpha-amylase", "alpha amylase", "amylase"],
  },
  "1400": {
    code: "1400",
    name: "Dextrin",
    category: "Thickener & Stabiliser",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Starch-derived thickener and carrier; high glycemic index carbohydrate, watch in Diabetic profiles.",
    aliases: ["dextrin", "roasted starch"],
  },
  "1442": {
    code: "1442",
    name: "Modified Food Starch",
    category: "Thickener & Stabiliser",
    riskTier: "moderate",
    kidsSafe: true,
    regulatoryNote:
      "Chemically cross-linked starch thickener (hydroxypropyl distarch phosphate); marker of ultra-processed sauces/noodles with high glycemic load.",
    aliases: [
      "modified food starch",
      "modified starch",
      "hydroxypropyl distarch phosphate",
      "modified corn starch",
    ],
  },
  "1520": {
    code: "1520",
    name: "Propylene Glycol",
    category: "Glazing & Flour Treatment Agent",
    riskTier: "moderate",
    kidsSafe: false,
    regulatoryNote:
      "Synthetic flavour solvent and humectant capped under FSSAI; limit unnecessary synthetic carrier intake in children.",
    aliases: ["propylene glycol", "propane-1,2-diol"],
  },
};

const HIDDEN_SUGAR_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  {
    label: "Invert Sugar / Syrup",
    pattern:
      /\binvert(?:ed)?\s*(?:sugar\s*syrup|sugar|syrup)\b|इन्वर्ट\s*(?:शुगर|सिरप)/i,
  },
  {
    label: "Liquid Glucose",
    pattern: /\bliquid\s*glucose\b|लिक्विड\s*ग्लूकोज/i,
  },
  {
    label: "High Fructose Corn Syrup",
    pattern: /\b(?:high[- ]fructose\s*corn\s*syrup|hfcs)\b/i,
  },
  { label: "Corn Syrup", pattern: /\bcorn\s*syrup\b/i },
  { label: "Glucose Syrup", pattern: /\bglucose\s*syrup\b/i },
  {
    label: "Fruit Juice Concentrate",
    pattern: /\b(?:fruit|apple|grape|orange)\s*juice\s*concentrate\b/i,
  },
  {
    label: "Maltodextrin",
    pattern: /\bmaltodextrin\b|माल्टोडेक्स्ट्रिन/i,
  },
  { label: "Dextrose", pattern: /\bdextrose\b|डेक्सट्रोज/i },
  { label: "Maltose", pattern: /\bmaltose\b/i },
  { label: "Fructose", pattern: /\bfructose\b/i },
  { label: "Glucose", pattern: /\bglucose\b|ग्लूकोज/i },
  {
    label: "Jaggery / Gur / Khand",
    pattern: /\b(?:jaggery|gur|khand)\b|गुड़|गूळ/i,
  },
  { label: "Molasses", pattern: /\bmolasses\b/i },
  { label: "Honey", pattern: /\bhoney\b|शहद|मध/i },
  {
    label: "Caramel",
    pattern: /\bcaramel(?:\s*syrup|\s*sugar)?\b/i,
  },
];

const DIRECT_SUGAR_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: "Cane Sugar", pattern: /\bcane\s*sugar\b/i },
  { label: "Icing Sugar", pattern: /\bicing\s*sugar\b/i },
  { label: "Brown Sugar", pattern: /\bbrown\s*sugar\b/i },
  { label: "Castor Sugar", pattern: /\b(?:castor|caster)\s*sugar\b/i },
  { label: "Sucrose", pattern: /\bsucrose\b/i },
  {
    label: "Added Sugar",
    pattern:
      /\b(?:added\s*sugar|refined\s*sugar|white\s*sugar|raw\s*sugar|sugar)\b|चीनी|साखर/i,
  },
];

const PALM_OIL_PATTERN =
  /\b(?:palmolein|palm\s*oil|palm\s*kernel\s*oil|palm\s*olein|fractionated\s*palm|hydrogenated\s*vegetable\s*(?:oil|fat)|hydrogenated\s*palm\s*(?:oil|fat)|partially\s*hydrogenated|vanaspati)\b|पाम\s*(?:तेल|ऑयल)|वनस्पती|वनस्पति/i;

const REFINED_FLOUR_PATTERN =
  /\b(?:maida|refined\s*wheat\s*flour|refined\s*flour|all[- ]purpose\s*flour|bleached\s*(?:wheat\s*)?flour)\b|मैदा/i;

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

function splitCommaPreservingNestedParens(input: string): string[] {
  return splitTopLevelCommas(input);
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
              const subTokens = splitCommaPreservingNestedParens(parenBuffer);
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

  // Strip trailing single letter if base exists, e.g. 960a -> 960, 150 -> 150a (only if exact or sub)
  const baseDigits = cleaned.replace(/[a-z]+$/i, "");
  if (FSSAI_INS_DATABASE[baseDigits]) {
    return baseDigits;
  }

  return null;
}

/**
 * Extracts matched FSSAI INS codes from a single text line (ingredient or decoded code)
 * without producing false positives on standalone nutrition numbers (e.g., 100%, 200g, 300mg).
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
  // Scan segments inside (...) while ignoring measurement numbers like (100g), (200mg), (100%)
  const parenListRegex = /\(([^()]+(?:\([ivx]+\)[^()]*)*)\)/gi;
  while ((match = parenListRegex.exec(source)) !== null) {
    const inner = match[1];
    // Skip obvious nutrition/quantity clauses unless they clearly look like an additive list
    const tokenRegex = /\b(\d{3,4}(?:\([ivx]+\)|[a-z])?)\b(?!\s*(?:%|g\b|mg\b|mcg\b|µg\b|kg\b|ml\b|l\b|kcal\b|cal\b|iu\b))/gi;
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

export function evaluateClinicalRules(params: {
  nutritionPer100g: RawNutritionPer100g;
  rawIngredients: string[];
  decodedInsHintCodes?: string[];
  activeProfiles: HealthProfile[];
  frontClaims?: string[];
  hasFrontClaims?: boolean;
}): ClinicalEvaluationResult {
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
  let score = 90;
  ruleAuditTrail.push({
    rule: "Minimally Processed Baseline",
    detail: "Starting clinical score for whole / minimally processed foods",
    pointsDelta: 90,
    category: "baseline",
  });

  // 1. FSSAI / ICMR-NIN Red-Hexagon HFSS Nutrient Triggers (always logged with measured vs limit)
  const hfssHexagonWarnings: HfssHexagonWarning[] = [];

  const sugarThreshold = isDiabetic || isKidsSafe ? 10 : 22.5;
  const sugarProfileTag = isDiabetic
    ? "Diabetic"
    : isKidsSafe
      ? "Kids-Safe"
      : "FSSAI/ICMR-NIN";

  const measuredSugarForRules =
    typeof nutritionPer100g.total_sugar_g === "number" &&
    Number.isFinite(nutritionPer100g.total_sugar_g)
      ? nutritionPer100g.total_sugar_g
      : typeof nutritionPer100g.added_sugar_g === "number" &&
          Number.isFinite(nutritionPer100g.added_sugar_g)
        ? nutritionPer100g.added_sugar_g
        : null;

  if (measuredSugarForRules !== null) {
    const sugarVal = measuredSugarForRules;
    if (sugarVal > sugarThreshold) {
      hfssHexagonWarnings.push({
        type: "HIGH IN TOTAL SUGAR",
        measuredValue: `${sugarVal}g/100g`,
        thresholdValue: `> ${sugarThreshold}g/100g`,
        profileTriggered: sugarProfileTag,
      });
      const penalty = isDiabetic || isKidsSafe ? -28 : -22;
      score += penalty;
      ruleAuditTrail.push({
        rule: "HFSS Total Sugar Check",
        detail: `${sugarVal}g/100g vs ${sugarProfileTag} limit <= ${sugarThreshold}g/100g (EXCEEDED)`,
        pointsDelta: penalty,
        category: "hfss",
      });
    } else if (isDiabetic && sugarVal > 5) {
      score -= 8;
      ruleAuditTrail.push({
        rule: "HFSS Total Sugar Check (Diabetic Caution)",
        detail: `${sugarVal}g/100g vs ideal Diabetic limit <= 5g/100g (HFSS limit <= ${sugarThreshold}g/100g)`,
        pointsDelta: -8,
        category: "hfss",
      });
    } else {
      ruleAuditTrail.push({
        rule: "HFSS Total Sugar Check",
        detail: `${sugarVal}g/100g vs ${sugarProfileTag} limit <= ${sugarThreshold}g/100g (Within limit)`,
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

  const sodiumThreshold = isLowSodium || isKidsSafe ? 250 : 600;
  const sodiumProfileTag = isLowSodium
    ? "Low Sodium"
    : isKidsSafe
      ? "Kids-Safe"
      : "FSSAI/ICMR-NIN";
  const thresholdSalt = ((sodiumThreshold * 2.5) / 1000).toFixed(2);

  if (
    typeof nutritionPer100g.sodium_mg === "number" &&
    Number.isFinite(nutritionPer100g.sodium_mg)
  ) {
    const sodiumVal = nutritionPer100g.sodium_mg;
    const saltEquiv = ((sodiumVal * 2.5) / 1000).toFixed(2);
    if (sodiumVal > sodiumThreshold) {
      hfssHexagonWarnings.push({
        type: "HIGH IN SALT / SODIUM",
        measuredValue: `${sodiumVal}mg sodium (${saltEquiv}g salt)/100g`,
        thresholdValue: `> ${sodiumThreshold}mg (${thresholdSalt}g salt)/100g`,
        profileTriggered: sodiumProfileTag,
      });
      const penalty = isLowSodium || isKidsSafe ? -28 : -20;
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

  const satFatThreshold = isKidsSafe ? 4.2 : 5;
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
      const penalty = isKidsSafe ? -20 : -16;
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
    if (transVal > 0.2) {
      score -= 20;
      ruleAuditTrail.push({
        rule: "FSSAI Trans Fat Check",
        detail: `${transVal}g/100g vs FSSAI/ICMR-NIN limit <= 0.2g/100g (EXCEEDED)`,
        pointsDelta: -20,
        category: "hfss",
      });
    } else {
      ruleAuditTrail.push({
        rule: "FSSAI Trans Fat Check",
        detail: `${transVal}g/100g vs FSSAI/ICMR-NIN limit <= 0.2g/100g (Within limit)`,
        pointsDelta: 0,
        category: "hfss",
      });
    }
  } else {
    ruleAuditTrail.push({
      rule: "FSSAI Trans Fat Check",
      detail: "Not listed on Nutrition Facts table (FSSAI/ICMR-NIN limit <= 0.2g/100g)",
      pointsDelta: 0,
      category: "hfss",
    });
  }

  // 3. Unified Ingredient Scanner: Direct Sugars, Hidden Syrups, Palm Oil, Top-3 & Full Classification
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

    // Scan INS additives across the full raw ingredient string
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

  if (hasPalmOilAnywhere) {
    score -= 12;
    ruleAuditTrail.push({
      rule: "Refined Palm Oil / Vanaspati Detected",
      detail: "Contains palmolein, palm oil, or hydrogenated vegetable fat",
      pointsDelta: -12,
      category: "ingredient",
    });
  }

  for (const alert of top3Alerts) {
    if (alert.flagType === "direct_sugar") {
      const delta = isDiabetic ? -16 : -12;
      score += delta;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Added Sugar)`,
        detail: alert.reason,
        pointsDelta: delta,
        category: "ingredient",
      });
    } else if (alert.flagType === "hidden_sugar") {
      const delta = isDiabetic ? -16 : -12;
      score += delta;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Hidden Sugar/Syrup)`,
        detail: alert.reason,
        pointsDelta: delta,
        category: "ingredient",
      });
    } else if (alert.flagType === "refined_flour") {
      const delta = isDiabetic || isGym ? -14 : -10;
      score += delta;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Refined Flour)`,
        detail: alert.reason,
        pointsDelta: delta,
        category: "ingredient",
      });
    } else if (alert.flagType === "palm_oil") {
      score -= 10;
      ruleAuditTrail.push({
        rule: `Top-3 Ingredient Flag (#${alert.position} Palm Oil)`,
        detail: alert.reason,
        pointsDelta: -10,
        category: "ingredient",
      });
    }
  }

  const nonTop3DirectSugars = directSugarsFound.filter((s) => s.rank > 3);
  if (nonTop3DirectSugars.length > 0) {
    const directPenalty = -Math.min(8, nonTop3DirectSugars.length * 4);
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
    const sugarAliasPenalty = -Math.min(12, hiddenSugarsFound.length * 4);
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
      const basePenalty = -8;
      const kidsPenalty = isKidsSafe && !additive.kidsSafe ? -6 : 0;
      const totalPenalty = basePenalty + kidsPenalty;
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
      const basePenalty = -4;
      const kidsPenalty = isKidsSafe && !additive.kidsSafe ? -4 : 0;
      const totalPenalty = basePenalty + kidsPenalty;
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
      score -= 4;
      ruleAuditTrail.push({
        rule: `Kids-Safe Caution: INS ${additive.code} (${additive.name})`,
        detail: "Additive is flagged unsuitable for children",
        pointsDelta: -4,
        category: "additive",
      });
    }
  }

  // Special combined chemical interaction: Benzoate (210/211/212) + Ascorbic Acid (300)
  const hasBenzoate =
    matchedMap.has("210") || matchedMap.has("211") || matchedMap.has("212");
  const hasVitaminC = matchedMap.has("300");
  if (hasBenzoate && hasVitaminC) {
    score -= 6;
    ruleAuditTrail.push({
      rule: "Benzoate + Vitamin C Benzene Caution",
      detail:
        "Benzoate preservative combined with Ascorbic Acid (INS 300) may form trace benzene under heat/light",
      pointsDelta: -6,
      category: "additive",
    });
  }

  // 5. Positive Nutrition Credits
  if (
    typeof nutritionPer100g.protein_g === "number" &&
    Number.isFinite(nutritionPer100g.protein_g) &&
    nutritionPer100g.protein_g >= 10
  ) {
    const credit = isGym ? 14 : 8;
    score += credit;
    ruleAuditTrail.push({
      rule: isGym
        ? "High Protein Credit (Gym / High Protein Boost)"
        : "High Protein Density Credit",
      detail: `${nutritionPer100g.protein_g}g/100g protein (>= 10g/100g)`,
      pointsDelta: credit,
      category: "nutrition_credit",
    });
  }

  if (
    typeof nutritionPer100g.fiber_g === "number" &&
    Number.isFinite(nutritionPer100g.fiber_g) &&
    nutritionPer100g.fiber_g >= 6
  ) {
    const credit = isDiabetic ? 10 : 7;
    score += credit;
    ruleAuditTrail.push({
      rule: isDiabetic
        ? "High Dietary Fibre Credit (Diabetic Glycemic Buffer)"
        : "High Dietary Fibre Credit",
      detail: `${nutritionPer100g.fiber_g}g/100g dietary fibre (>= 6g/100g)`,
      pointsDelta: credit,
      category: "nutrition_credit",
    });
  }

  const cleanlinessScore = Math.max(0, Math.min(100, Math.round(score)));

  // 6. Deterministic Prolonged-Consumption & Organ-System Health Impact Predictor
  const prolongedUseImpacts: ProlongedUseImpact[] = [];

  // 6a. Metabolic & Blood Sugar
  const top3MaidaAlerts = top3Alerts.filter(
    (a) => a.flagType === "refined_flour"
  );
  const sugarVal = nutritionPer100g.total_sugar_g;
  const hasHighSugarNum =
    typeof sugarVal === "number" && Number.isFinite(sugarVal) && sugarVal > 15;
  const hasDiabeticSugarTrigger =
    isDiabetic &&
    typeof sugarVal === "number" &&
    Number.isFinite(sugarVal) &&
    sugarVal > 10;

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
      (sugarVal > 15 || (isDiabetic && sugarVal > 10))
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
        sugarVal > (isDiabetic ? 10 : 22.5)) ||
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
    satFatVal > 5;
  const hasHighTransFat =
    typeof transFatVal === "number" &&
    Number.isFinite(transFatVal) &&
    transFatVal > 0.2;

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
      (typeof satFatVal === "number" && satFatVal > 8) ||
      (hasHighSatFat && hasPalmOilAnywhere);

    prolongedUseImpacts.push({
      organSystem: "Heart & Cholesterol",
      severity: isHighHeart ? "High Risk" : "Moderate Risk",
      triggeredBy: Array.from(new Set(triggers)),
      shortTermEffect:
        "Increases post-meal lipid load and causes temporary arterial endothelial stiffness during digestion.",
      longTermImpact:
        "Daily consumption over 6–24+ months elevates LDL ('bad') cholesterol, accelerates arterial plaque buildup, and adds long-term cardiovascular strain (ICMR-NIN Guidelines).",
      safeConsumptionFrequency: isHighHeart
        ? "Occasional Treat Only (≤ 1–2x / week)"
        : "Limit to Small Portions (2–3x / week)",
    });
  }

  // 6c. Gut Microbiome & Digestion
  const gutEmulsifierCodes = new Set(["471", "476", "407", "466", "415"]);
  const gutPreservativeCodes = new Set(["211", "202", "223"]);
  const matchedGutAdditives = matchedInsAdditives.filter(
    (a) => gutEmulsifierCodes.has(a.code) || gutPreservativeCodes.has(a.code)
  );
  const fiberVal = nutritionPer100g.fiber_g;
  const hasLowFiberWithMaida =
    hasMaidaAnywhere &&
    typeof fiberVal === "number" &&
    Number.isFinite(fiberVal) &&
    fiberVal < 3;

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
  const sodiumHeavyCodes = new Set(["621", "211", "339", "450", "451", "452"]);
  const matchedSodiumAdditives = matchedInsAdditives.filter((a) =>
    sodiumHeavyCodes.has(a.code)
  );
  const hasElevatedSodium =
    typeof sodiumVal === "number" &&
    Number.isFinite(sodiumVal) &&
    sodiumVal > (isLowSodium ? 250 : 400);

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
        sodiumVal > (isLowSodium ? 250 : 600)) ||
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
  const neuroColourAndSweetenerCodes = new Set([
    "102",
    "104",
    "110",
    "122",
    "124",
    "129",
    "621",
    "950",
    "951",
    "952",
    "954",
    "955",
  ]);
  const matchedChildAdditives = matchedInsAdditives.filter(
    (a) =>
      neuroColourAndSweetenerCodes.has(a.code) ||
      (isKidsSafe && !a.kidsSafe)
  );
  const hasKidsSugarTrigger =
    isKidsSafe &&
    ((typeof sugarVal === "number" &&
      Number.isFinite(sugarVal) &&
      sugarVal > 10) ||
      directSugarsFound.length > 0 ||
      hiddenSugarsFound.length > 0);

  if (matchedChildAdditives.length > 0 || hasKidsSugarTrigger) {
    const triggers: string[] = matchedChildAdditives.map(
      (a) => `INS ${a.code} (${a.name})`
    );
    if (hasKidsSugarTrigger) {
      if (typeof sugarVal === "number" && sugarVal > 10) {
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
        sugarVal > 15);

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
      safeConsumptionFrequency: "Suitable for Regular Intake",
    });
  }

  const hasAnyHighRisk = prolongedUseImpacts.some(
    (p) => p.severity === "High Risk"
  );
  const hasAnyModerateRisk = prolongedUseImpacts.some(
    (p) => p.severity === "Moderate Risk"
  );

  const recommendedConsumptionFrequency =
    hasAnyHighRisk || cleanlinessScore < 40
      ? "Occasional Treat Only (≤ 1–2x / week)"
      : hasAnyModerateRisk || cleanlinessScore < 70
        ? "Limit to Small Portions (2–3x / week)"
        : "Suitable for Regular Intake";

  const icmrNinDisclaimer =
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months in the context of overall diet and physical activity, not an occasional single serving.";

  const verdictLabel =
    cleanlinessScore >= 70
      ? "Clean Choice"
      : cleanlinessScore >= 40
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
