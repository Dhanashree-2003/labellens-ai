import type { HealthProfile, IngredientFilter, Language } from "@/lib/types";

/**
 * Gemini model identifier used for multimodal label OCR and claim translation.
 */
export const GEMINI_MODEL_NAME = "gemini-3.5-flash-lite";

/**
 * Exponential/linear retry delays (ms) for transient Gemini 503 responses.
 */
export const ANALYZE_RETRY_DELAYS_MS = [1000, 2000, 3000] as const;

/**
 * Maximum uploaded image payload size (6 MB) accepted by backend routes.
 */
export const MAX_IMAGE_BYTES = 6 * 1024 * 1024;

/**
 * Client-side JPEG compression defaults keeping uploads under Vercel serverless limits.
 */
export const MAX_UPLOAD_IMAGE_WIDTH = 1400;
export const DEFAULT_JPEG_QUALITY = 0.82;
export const MIN_JPEG_QUALITY = 0.62;
export const MAX_VERCEL_SAFE_IMAGE_BYTES = 1_800_000;
export const HIGH_RES_FILE_SIZE_THRESHOLD_BYTES = 1_200_000;

/**
 * Allowed MIME types for uploaded label photos.
 */
export const ALLOWED_IMAGE_MIME_TYPES: ReadonlySet<string> = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
]);

/**
 * Local storage and custom DOM event names for UI language persistence.
 */
export const LANGUAGE_STORAGE_KEY = "labellens-language";
export const LANGUAGE_EVENT = "labellens-language-change";

/**
 * Ordered list of selectable consumer health profiles.
 */
export const HEALTH_PROFILES: readonly HealthProfile[] = [
  "General",
  "Diabetic",
  "Low Sodium",
  "Gym / High Protein",
  "Kids-Safe",
];

/**
 * Ordered list of ingredient breakdown filter tabs.
 */
export const INGREDIENT_FILTERS: readonly IngredientFilter[] = [
  "All",
  "Avoid",
  "Caution",
  "Safe",
];

/**
 * Maximum characters accepted by the claim translation endpoint.
 */
export const MAX_TRANSLATE_TEXT_LENGTH = 500;

/**
 * Rate limit thresholds (requests and sliding window durations).
 */
export const ANALYZE_RATE_LIMIT_MAX = 20;
export const ANALYZE_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const TRANSLATE_RATE_LIMIT_MAX = 30;
export const TRANSLATE_RATE_LIMIT_WINDOW_MS = 60 * 1000;
export const LOGIN_RATE_LIMIT_MAX = 10;
export const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const REGISTER_RATE_LIMIT_MAX = 5;
export const REGISTER_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const RATE_LIMIT_MAX_BUCKETS = 5000;
export const CLIENT_DEFAULT_RATE_LIMIT_WAIT_SEC = 40;
export const CLIENT_UNAVAILABLE_RETRY_DELAY_MS = 1200;

/**
 * Session cookie and auth configuration constants.
 */
export const SESSION_COOKIE_NAME = "labellens_session";
export const ACCOUNT_COOKIE_NAME = "labellens_account";
export const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;
export const MIN_PASSWORD_LENGTH = 8;
export const MIN_FULL_NAME_LENGTH = 2;

/**
 * Clinical scoring bounds and FSSAI / ICMR-NIN nutrient thresholds (per 100g/100ml).
 */
export const BASELINE_CLINICAL_SCORE = 90;
export const SCORE_MIN = 0;
export const SCORE_MAX = 100;
export const VERDICT_CLEAN_MIN_SCORE = 70;
export const VERDICT_MODERATE_MIN_SCORE = 40;
export const RESIDUAL_DOWNGRADE_MIN_SCORE = 85;

export const SUGAR_THRESHOLD_STRICT_G = 10;
export const SUGAR_THRESHOLD_GENERAL_G = 22.5;
export const SUGAR_DIABETIC_CAUTION_G = 5;
export const SUGAR_HIGH_METABOLIC_GENERAL_G = 15;

export const SODIUM_THRESHOLD_STRICT_MG = 250;
export const SODIUM_THRESHOLD_GENERAL_MG = 600;
export const SODIUM_ORGAN_IMPACT_GENERAL_MG = 300;
export const SODIUM_ORGAN_IMPACT_LOW_SODIUM_MG = 120;
export const SALT_EQUIVALENT_MULTIPLIER = 2.5;

export const SAT_FAT_THRESHOLD_KIDS_G = 4.2;
export const SAT_FAT_THRESHOLD_GENERAL_G = 5;
export const SAT_FAT_HIGH_HEART_G = 8;
export const TRANS_FAT_THRESHOLD_G = 0.2;

export const HIGH_PROTEIN_THRESHOLD_G = 10;
export const HIGH_FIBER_THRESHOLD_G = 6;
export const LOW_FIBER_MAIDA_THRESHOLD_G = 3;

/**
 * Deterministic scoring deltas (credits & penalties).
 */
export const PENALTY_SUGAR_STRICT = -28;
export const PENALTY_SUGAR_GENERAL = -22;
export const PENALTY_SUGAR_DIABETIC_CAUTION = -8;
export const PENALTY_SODIUM_STRICT = -28;
export const PENALTY_SODIUM_GENERAL = -20;
export const PENALTY_SAT_FAT_KIDS = -20;
export const PENALTY_SAT_FAT_GENERAL = -16;
export const PENALTY_TRANS_FAT = -20;
export const PENALTY_PALM_OIL_ANYWHERE = -12;
export const PENALTY_TOP3_SUGAR_DIABETIC = -16;
export const PENALTY_TOP3_SUGAR_GENERAL = -12;
export const PENALTY_TOP3_MAIDA_STRICT = -14;
export const PENALTY_TOP3_MAIDA_GENERAL = -10;
export const PENALTY_TOP3_PALM_OIL = -10;
export const PENALTY_NON_TOP3_DIRECT_SUGAR_EACH = 4;
export const PENALTY_NON_TOP3_DIRECT_SUGAR_CAP = 8;
export const PENALTY_HIDDEN_SUGAR_EACH = 4;
export const PENALTY_HIDDEN_SUGAR_CAP = 12;
export const PENALTY_ADDITIVE_HIGH = -8;
export const PENALTY_ADDITIVE_HIGH_KIDS_EXTRA = -6;
export const PENALTY_ADDITIVE_MODERATE = -4;
export const PENALTY_ADDITIVE_MODERATE_KIDS_EXTRA = -4;
export const PENALTY_ADDITIVE_LOW_KIDS_UNSAFE = -4;
export const PENALTY_BENZOATE_VITAMIN_C = -6;
export const CREDIT_PROTEIN_GYM = 14;
export const CREDIT_PROTEIN_GENERAL = 8;
export const CREDIT_FIBER_DIABETIC = 10;
export const CREDIT_FIBER_GENERAL = 7;

/**
 * Additive code sets used by clinical interaction and prolonged organ-system rules.
 */
export const BENZOATE_ADDITIVE_CODES: ReadonlySet<string> = new Set([
  "210",
  "211",
  "212",
]);
export const VITAMIN_C_ADDITIVE_CODE = "300";

export const GUT_EMULSIFIER_CODES: ReadonlySet<string> = new Set([
  "471",
  "476",
  "407",
  "466",
  "415",
]);
export const GUT_PRESERVATIVE_CODES: ReadonlySet<string> = new Set([
  "211",
  "202",
  "223",
]);
export const SODIUM_HEAVY_CODES: ReadonlySet<string> = new Set([
  "621",
  "211",
  "339",
  "450",
  "451",
  "452",
]);
export const NEURO_COLOUR_AND_SWEETENER_CODES: ReadonlySet<string> = new Set([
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

/**
 * Hidden sugar / syrup alias patterns recognized across English, Hindi, and Marathi labels.
 */
export const HIDDEN_SUGAR_PATTERNS: ReadonlyArray<{
  label: string;
  pattern: RegExp;
}> = [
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

/**
 * Direct added sugar patterns recognized across English, Hindi, and Marathi labels.
 */
export const DIRECT_SUGAR_PATTERNS: ReadonlyArray<{
  label: string;
  pattern: RegExp;
}> = [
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

/**
 * Pattern detecting palm oil, palmolein, and hydrogenated vegetable fat (vanaspati).
 */
export const PALM_OIL_PATTERN =
  /\b(?:palmolein|palm\s*oil|palm\s*kernel\s*oil|palm\s*olein|fractionated\s*palm|hydrogenated\s*vegetable\s*(?:oil|fat)|hydrogenated\s*palm\s*(?:oil|fat)|partially\s*hydrogenated|vanaspati)\b|पाम\s*(?:तेल|ऑयल)|वनस्पती|वनस्पति/i;

/**
 * Pattern detecting refined wheat flour (maida) aliases.
 */
export const REFINED_FLOUR_PATTERN =
  /\b(?:maida|refined\s*wheat\s*flour|refined\s*flour|all[- ]purpose\s*flour|bleached\s*(?:wheat\s*)?flour)\b|मैदा/i;

/**
 * Static localized strings for prolonged-use organ impact projections in Hindi and Marathi.
 */
export const PROLONGED_USE_TRANSLATIONS: Record<
  Exclude<Language, "English">,
  Record<string, string>
> = {
  Hindi: {
    "Occasional Treat Only (≤ 1–2x / week)":
      "केवल कभी-कभार सेवन (सप्ताह में ≤ 1–2 बार)",
    "Limit to Small Portions (2–3x / week)":
      "सीमित मात्रा में सेवन (सप्ताह में 2–3 बार)",
    "Suitable for Regular Intake": "नियमित सेवन के लिए उपयुक्त",
    "Low Risk — Watch Portion Size (20–30 g/day)":
      "कम जोखिम — मात्रा नियंत्रित रखें (20–30 ग्राम/दिन)",
    "Back Label Required": "पीछे का लेबल आवश्यक है",
    "This front-pack photo contains no nutritional table, no ingredients list, and no front-of-pack health claims to audit. Please upload the back-of-pack nutrition and ingredients photo to generate a clinical FSSAI score.":
      "इस फ्रंट-पैक फ़ोटो में कोई पोषण तालिका, सामग्री सूची या फ़्रंट-ऑफ़-पैक स्वास्थ्य दावा नहीं है। क्लिनिकल FSSAI स्कोर प्राप्त करने के लिए कृपया पैकेट के पीछे की पोषण और सामग्री फ़ोटो अपलोड करें।",
    "Front claims were detected, but nutritional values, ingredients, and FSSAI Red-Hexagon thresholds cannot be verified without uploading the back-of-pack photo.":
      "फ्रंट दावे मिले हैं, लेकिन पैकेट के पीछे की फ़ोटो अपलोड किए बिना पोषण मान, सामग्री और FSSAI रेड-हेक्सागोन सीमाओं की पुष्टि नहीं की जा सकती।",
    "ICMR-NIN Clinical Note: Upload the back-of-pack nutrition facts table and ingredients list to calculate a clinical score and prolonged-use organ impact prediction.":
      "ICMR-NIN क्लिनिकल नोट: क्लिनिकल स्कोर और दीर्घकालिक अंग-प्रभाव विश्लेषण देखने के लिए कृपया पैकेट के पीछे की पोषण तालिका और सामग्री सूची अपलोड करें।",
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months in the context of overall diet and physical activity, not an occasional single serving.":
      "ICMR-NIN क्लिनिकल नोट: ये प्रभाव कभी-कभार एक बार खाने के बजाय 6–24+ महीनों तक रोज़ाना नियमित सेवन और समग्र आहार-जीवनशैली के संदर्भ में दर्शाए गए हैं।",
    "Diabetic alert: triggers a rapid post-meal blood glucose spike, sharp insulin surge, and rebound fatigue.":
      "डायबिटिक चेतावनी: खाने के तुरंत बाद ब्लड शुगर में तेज़ उछाल, इंसुलिन स्पाइक और कुछ देर बाद थकान पैदा करता है।",
    "Daily consumption over 6–24+ months accelerates insulin resistance, visceral fat storage, fatty liver progression, and poor HbA1c / Type-2 diabetes control (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से इंसुलिन रेज़िस्टेंस, पेट के आसपास विसरल फैट जमाव, फैटी लिवर और HbA1c / टाइप-2 डायबिटीज़ नियंत्रण बिगड़ने का खतरा बढ़ता है (ICMR-NIN दिशानिर्देश)।",
    "Causes a rapid blood glucose surge followed by an insulin spike and energy crash within 60–90 minutes.":
      "खाने के 60–90 मिनट के भीतर ब्लड शुगर में तेज़ उछाल, इंसुलिन स्पाइक और ऊर्जा में अचानक गिरावट लाता है।",
    "Daily consumption over 6–24+ months promotes repeated insulin spikes, visceral fat accumulation, fatty liver risk, and elevated Type-2 diabetes risk (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से बार-बार इंसुलिन उछाल, विसरल फैट जमाव, फैटी लिवर और टाइप-2 डायबिटीज़ का दीर्घकालिक जोखिम बढ़ता है (ICMR-NIN दिशानिर्देश)।",
    "Gentle digestion and steady post-meal energy without sharp glucose or sodium spikes.":
      "ब्लड शुगर या सोडियम में तेज़ उछाल के बिना सहज पाचन और संतुलित ऊर्जा प्रदान करता है।",
    "Supports balanced cardiometabolic health and gut comfort over 6–24+ months of regular dietary use (ICMR-NIN Guidelines).":
      "6–24+ महीनों के नियमित आहार में संतुलित हृदय-चयापचय स्वास्थ्य और पाचन आराम को सहारा देता है (ICMR-NIN दिशानिर्देश)।",
    "Naturally occurring sugars or energy-dense whole-food fats digest steadily in small servings without ultra-processed additives.":
      "प्राकृतिक शर्करा और संपूर्ण खाद्य पदार्थों की वसा बिना किसी अल्ट्रा-प्रोसेस्ड एडिटिव्स के सीमित मात्रा में आसानी से पचती है।",
    "In a clean whole-food matrix (score >= 85 with no HFSS triggers), moderate portioning (20–30 g/day) supports balanced long-term metabolic and cardiovascular health without risk escalation (ICMR-NIN Guidelines).":
      "स्वच्छ संपूर्ण-खाद्य श्रेणी (स्कोर >= 85 और बिना HFSS चेतावनी) में 20–30 ग्राम/दिन की संतुलित मात्रा दीर्घकालिक चयापचय और हृदय स्वास्थ्य का समर्थन करती है (ICMR-NIN दिशानिर्देश)।",
    "Increases post-meal lipid load and causes temporary arterial endothelial stiffness during digestion.":
      "खाने के बाद रक्त में वसा का भार बढ़ाता है और पाचन के दौरान धमनियों की लचक में अस्थायी जकड़न पैदा करता है।",
    "Daily consumption over 6–24+ months elevates LDL ('bad') cholesterol, promotes arterial plaque buildup, and adds long-term cardiovascular strain (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से LDL ('खराब') कोलेस्ट्रॉल बढ़ता है, धमनियों में प्लाक जमाव तेज़ होता है और हृदय पर दीर्घकालिक दबाव पड़ता है (ICMR-NIN दिशानिर्देश)।",
    "Slows gastric transit and can trigger post-meal bloating, heaviness, or mild gastric acidity.":
      "पाचन गति को धीमा करता है और खाने के बाद पेट फूलना, भारीपन या हल्की एसिडिटी पैदा कर सकता है।",
    "Prolonged daily intake over 6–24+ months irritates the gut mucosal barrier, lowers beneficial microbiome diversity, and promotes chronic bloating, acidity, and sluggish digestion (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक लगातार रोज़ाना सेवन आंत की सुरक्षात्मक परत को उत्तेजित कर सकता है, अच्छे गट बैक्टेरिया की विविधता घटाता है और पुरानी गैस, एसिडिटी व सुस्त पाचन को बढ़ावा देता है (ICMR-NIN दिशानिर्देश)।",
    "Low Sodium alert: causes immediate fluid retention, increased thirst, and a transient blood-pressure bump.":
      "कम सोडियम चेतावनी: तुरंत शरीर में पानी रुकने, अधिक प्यास लगने और रक्तचाप में अस्थायी बढ़ोतरी का कारण बनता है।",
    "Daily intake over 6–24+ months drives chronic fluid retention, arterial stiffness, worsening hypertension, and elevated kidney filtration strain—unsuitable for Low Sodium diets (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से लगातार फ्लूइड रिटेंशन, धमनियों की कठोरता, उच्च रक्तचाप और किडनी फ़िल्ट्रेशन पर अतिरिक्त दबाव बढ़ता है—कम सोडियम आहार के लिए अनुपयुक्त (ICMR-NIN दिशानिर्देश)।",
    "Triggers short-term water retention, increased thirst, and mild post-meal blood pressure elevation.":
      "खाने के बाद शरीर में अस्थायी पानी जमाव, प्यास और रक्तचाप में हल्की बढ़ोतरी करता है।",
    "Daily consumption over 6–24+ months contributes to chronic water retention, arterial stiffness, elevated hypertension risk, and added renal filtration workload (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से स्थायी पानी जमाव, धमनियों में जकड़न, हाइपरटेंशन का जोखिम और किडनी पर अतिरिक्त कार्यभार बढ़ता है (ICMR-NIN दिशानिर्देश)।",
    "Can cause brief hyperactivity/restlessness, attention dips, and rapid sugar highs/crashes in children.":
      "बच्चों में अस्थायी अतिसक्रियता/बेचैनी, एकाग्रता में कमी और शुगर के तेज़ उतार-चढ़ाव पैदा कर सकता है।",
    "Habitual intake over 6–24+ months reinforces early sweet-taste conditioning and exposes children to FSSAI Schedule II dye/sweetener attention and metabolic cautions (ICMR-NIN Guidelines).":
      "6–24+ महीनों की नियमित आदत बच्चों में मीठे स्वाद की लत बढ़ाती है और FSSAI अनुसूची II के कृत्रिम रंग/स्वीटनर संबंधी ध्यान व चयापचय जोखिमों के संपर्क में लाती है (ICMR-NIN दिशानिर्देश)।",
    "Steady energy release without synthetic dye or artificial sweetener stimulation.":
      "कृत्रिम रंगों या स्वीटनर्स की उत्तेजना के बिना स्थिर और संतुलित ऊर्जा देता है।",
    "Supports healthy taste-palate development and stable classroom attention when eaten as part of balanced Indian meals (ICMR-NIN Guidelines).":
      "संतुलित भारतीय आहार के साथ बच्चों में स्वस्थ स्वाद विकास और कक्षा में स्थिर एकाग्रता को सहारा देता है (ICMR-NIN दिशानिर्देश)।",
  },
  Marathi: {
    "Occasional Treat Only (≤ 1–2x / week)":
      "फक्त कधीतरी सेवन (आठवड्यातून ≤ १–२ वेळा)",
    "Limit to Small Portions (2–3x / week)":
      "मर्यादित प्रमाणात सेवन (आठवड्यातून २–३ वेळा)",
    "Suitable for Regular Intake": "नियमित सेवनासाठी योग्य",
    "Low Risk — Watch Portion Size (20–30 g/day)":
      "कमी धोका — प्रमाण मर्यादित ठेवा (२०–३० ग्रॅम/दिवस)",
    "Back Label Required": "मागील लेबल आवश्यक आहे",
    "This front-pack photo contains no nutritional table, no ingredients list, and no front-of-pack health claims to audit. Please upload the back-of-pack nutrition and ingredients photo to generate a clinical FSSAI score.":
      "या फ्रंट-पॅक फोटोमध्ये पोषण तक्ता, घटकांची यादी किंवा कोणताही आरोग्य दावा नाही. क्लिनिकल FSSAI स्कोअर मिळवण्यासाठी कृपया पॅकेटच्या मागील पोषण व घटक यादीचा फोटो अपलोड करा.",
    "Front claims were detected, but nutritional values, ingredients, and FSSAI Red-Hexagon thresholds cannot be verified without uploading the back-of-pack photo.":
      "पुढील दावे आढळले आहेत, परंतु पॅकेटच्या मागील फोटोशिवाय पोषणमूल्ये, घटक आणि FSSAI रेड-हेक्सागॉन मर्यादांची पडताळणी करता येत नाही.",
    "ICMR-NIN Clinical Note: Upload the back-of-pack nutrition facts table and ingredients list to calculate a clinical score and prolonged-use organ impact prediction.":
      "ICMR-NIN क्लिनिकल टीप: क्लिनिकल स्कोअर आणि दीर्घकालीन अवयव-परिणाम तपासण्यासाठी कृपया पॅकेटच्या मागील पोषण तक्ता आणि घटक यादीचा फोटो अपलोड करा.",
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months in the context of overall diet and physical activity, not an occasional single serving.":
      "ICMR-NIN क्लिनिकल टीप: हे निष्कर्ष एखाद्या वेळी खाल्लेल्या एक वेळच्या सेवनाऐवजी ६–२४+ महिने दररोजच्या नियमित सेवनावर आणि एकूण आहार-जीवनशैलीवर आधारित आहेत.",
    "Diabetic alert: triggers a rapid post-meal blood glucose spike, sharp insulin surge, and rebound fatigue.":
      "मधुमेह इशारा: जेवणानंतर रक्तातील साखरेत वेगाने वाढ, इन्सुलिन उसळी आणि त्यानंतर थकवा निर्माण करतो.",
    "Daily consumption over 6–24+ months accelerates insulin resistance, visceral fat storage, fatty liver progression, and poor HbA1c / Type-2 diabetes control (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनाने इन्सुलिन रेझिस्टन्स, पोटाभोवती चरबी साठणे, फॅटी लिव्हर आणि HbA1c / टाइप-२ मधुमेह नियंत्रणावर वाईट परिणाम होण्याचा धोका वाढतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Causes a rapid blood glucose surge followed by an insulin spike and energy crash within 60–90 minutes.":
      "सेवनानंतर ६०–९० मिनिटांत रक्तातील साखरेत वेगवान वाढ, इन्सुलिन उसळी आणि अचानक थकवा आणतो.",
    "Daily consumption over 6–24+ months promotes repeated insulin spikes, visceral fat accumulation, fatty liver risk, and elevated Type-2 diabetes risk (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनामुळे वारंवार इन्सुलिन उसळी, पोटातील चरबी वाढ, फॅटी लिव्हर आणि टाइप-२ मधुमेहाचा दीर्घकालीन धोका वाढतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Gentle digestion and steady post-meal energy without sharp glucose or sodium spikes.":
      "साखर किंवा सोडियममध्ये तीव्र वाढ न करता हलके पचन आणि स्थिर ऊर्जा देतो.",
    "Supports balanced cardiometabolic health and gut comfort over 6–24+ months of regular dietary use (ICMR-NIN Guidelines).":
      "६–२४+ महिन्यांच्या नियमित आहारात संतुलित हृदय-चयापचय आरोग्य आणि पचन सुखकर ठेवण्यास मदत करतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Naturally occurring sugars or energy-dense whole-food fats digest steadily in small servings without ultra-processed additives.":
      "नैसर्गिक साखर आणि संपूर्ण अन्नपदार्थांतील स्निग्धांश कोणत्याही अल्ट्रा-प्रोसेस्ड घटकांशिवाय लहान प्रमाणात हळुवार पचतात.",
    "In a clean whole-food matrix (score >= 85 with no HFSS triggers), moderate portioning (20–30 g/day) supports balanced long-term metabolic and cardiovascular health without risk escalation (ICMR-NIN Guidelines).":
      "स्वच्छ संपूर्ण-अन्न श्रेणीत (स्कोअर >= ८५ आणि कोणतीही HFSS चेतावणी नसताना) २०–३० ग्रॅम/दिवस मर्यादित प्रमाण दीर्घकालीन चयापचय आणि हृदय आरोग्यास पूरक ठरते (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Increases post-meal lipid load and causes temporary arterial endothelial stiffness during digestion.":
      "सेवनानंतर रक्तातील चरबीचा भार वाढवतो आणि पचनादरम्यान रक्तवाहिन्यांच्या लवचिकतेत तात्पुरती ताठरता आणतो.",
    "Daily consumption over 6–24+ months elevates LDL ('bad') cholesterol, promotes arterial plaque buildup, and adds long-term cardiovascular strain (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनाने LDL ('वाईट') कोलेस्टेरॉल वाढते, रक्तवाहिन्यांमध्ये प्लाक साठतो आणि हृदयावर दीर्घकालीन ताण येतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Slows gastric transit and can trigger post-meal bloating, heaviness, or mild gastric acidity.":
      "पचनक्रिया मंदावतो आणि खाल्ल्यानंतर पोट फुगणे, जडपणा किंवा सौम्य आम्लपित्त होऊ शकते.",
    "Prolonged daily intake over 6–24+ months irritates the gut mucosal barrier, lowers beneficial microbiome diversity, and promotes chronic bloating, acidity, and sluggish digestion (ICMR-NIN Guidelines).":
      "६–२४+ महिने सतत दररोज सेवनाने आतड्यांच्या आतील आवरणास त्रास होतो, उपयुक्त गट बॅक्टेरियांची विविधता घटते आणि जुनाट गॅस, आम्लपित्त व मंद पचन वाढते (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Low Sodium alert: causes immediate fluid retention, increased thirst, and a transient blood-pressure bump.":
      "कमी सोडियम इशारा: तात्काळ शरीरात पाणी साठणे, जास्त तहान लागणे आणि रक्तदाबात तात्पुरती वाढ निर्माण करतो.",
    "Daily intake over 6–24+ months drives chronic fluid retention, arterial stiffness, worsening hypertension, and elevated kidney filtration strain—unsuitable for Low Sodium diets (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनाने कायमस्वरूपी पाणी साठणे, रक्तवाहिन्या कडक होणे, उच्च रक्तदाब वाढणे आणि मूत्रपिंडावर अतिरिक्त ताण येतो—कमी सोडियम आहारासाठी अयोग्य (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Triggers short-term water retention, increased thirst, and mild post-meal blood pressure elevation.":
      "खाल्ल्यानंतर शरीरात तात्पुरते पाणी साठणे, तहान आणि रक्तदाबात सौम्य वाढ घडवून आणतो.",
    "Daily consumption over 6–24+ months contributes to chronic water retention, arterial stiffness, elevated hypertension risk, and added renal filtration workload (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनामुळे दीर्घकालीन पाणी साठणे, रक्तवाहिन्यांची ताठरता, उच्च रक्तदाबाचा धोका आणि मूत्रपिंडावरील कामाचा भार वाढतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Can cause brief hyperactivity/restlessness, attention dips, and rapid sugar highs/crashes in children.":
      "मुलांमध्ये तात्पुरती अस्वस्थता/अतिचंचलता, एकाग्रता कमी होणे आणि साखरेची जलद चढ-उतार घडवू शकतो.",
    "Habitual intake over 6–24+ months reinforces early sweet-taste conditioning and exposes children to FSSAI Schedule II dye/sweetener attention and metabolic cautions (ICMR-NIN Guidelines).":
      "६–२४+ महिन्यांच्या नियमित सवयीमुळे मुलांना गोड चवीचे व्यसन लागते आणि FSSAI अनुसूची II मधील कृत्रिम रंग व स्वीटनर्सच्या एकाग्रता व चयापचय इशाऱ्यांचा धोका वाढतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Steady energy release without synthetic dye or artificial sweetener stimulation.":
      "कृत्रिम रंग किंवा स्वीटनर्सच्या उत्तेजनाशिवाय स्थिर आणि संतुलित ऊर्जा देतो.",
    "Supports healthy taste-palate development and stable classroom attention when eaten as part of balanced Indian meals (ICMR-NIN Guidelines).":
      "संतुलित भारतीय आहारासोबत मुलांच्या निरोगी चव विकासास आणि शाळेतील स्थिर एकाग्रतेस मदत करतो (ICMR-NIN मार्गदर्शक तत्त्वे).",
  },
};
