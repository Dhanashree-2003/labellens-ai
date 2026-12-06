import type { ProlongedUseImpact } from "@/lib/fssaiClinicalEngine";
import type { Language } from "@/lib/i18n";

const STRING_TRANSLATIONS: Record<
  Exclude<Language, "English">,
  Record<string, string>
> = {
  Hindi: {
    // Frequencies
    "Occasional Treat Only (≤ 1–2x / week)":
      "केवल कभी-कभार सेवन (सप्ताह में ≤ 1–2 बार)",
    "Limit to Small Portions (2–3x / week)":
      "सीमित मात्रा में सेवन (सप्ताह में 2–3 बार)",
    "Suitable for Regular Intake": "नियमित सेवन के लिए उपयुक्त",
    "Back Label Required": "पीछे का लेबल आवश्यक है",

    // Front-Only Messages
    "This front-pack photo contains no nutritional table, no ingredients list, and no front-of-pack health claims to audit. Please upload the back-of-pack nutrition and ingredients photo to generate a clinical FSSAI score.":
      "इस फ्रंट-पैक फ़ोटो में कोई पोषण तालिका, सामग्री सूची या फ़्रंट-ऑफ़-पैक स्वास्थ्य दावा नहीं है। क्लिनिकल FSSAI स्कोर प्राप्त करने के लिए कृपया पैकेट के पीछे की पोषण और सामग्री फ़ोटो अपलोड करें।",
    "Front claims were detected, but nutritional values, ingredients, and FSSAI Red-Hexagon thresholds cannot be verified without uploading the back-of-pack photo.":
      "फ्रंट दावे मिले हैं, लेकिन पैकेट के पीछे की फ़ोटो अपलोड किए बिना पोषण मान, सामग्री और FSSAI रेड-हेक्सागोन सीमाओं की पुष्टि नहीं की जा सकती।",
    "ICMR-NIN Clinical Note: Upload the back-of-pack nutrition facts table and ingredients list to calculate a clinical score and prolonged-use organ impact prediction.":
      "ICMR-NIN क्लिनिकल नोट: क्लिनिकल स्कोर और दीर्घकालिक अंग-प्रभाव विश्लेषण देखने के लिए कृपया पैकेट के पीछे की पोषण तालिका और सामग्री सूची अपलोड करें।",

    // Disclaimer
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months in the context of overall diet and physical activity, not an occasional single serving.":
      "ICMR-NIN क्लिनिकल नोट: ये प्रभाव कभी-कभार एक बार खाने के बजाय 6–24+ महीनों तक रोज़ाना नियमित सेवन और समग्र आहार-जीवनशैली के संदर्भ में दर्शाए गए हैं।",

    // Metabolic & Blood Sugar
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

    // Heart & Cholesterol
    "Increases post-meal lipid load and causes temporary arterial endothelial stiffness during digestion.":
      "खाने के बाद रक्त में वसा का भार बढ़ाता है और पाचन के दौरान धमनियों की लचक में अस्थायी जकड़न पैदा करता है।",
    "Daily consumption over 6–24+ months elevates LDL ('bad') cholesterol, promotes arterial plaque buildup, and adds long-term cardiovascular strain (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से LDL ('खराब') कोलेस्ट्रॉल बढ़ता है, धमनियों में प्लाक जमाव तेज़ होता है और हृदय पर दीर्घकालिक दबाव पड़ता है (ICMR-NIN दिशानिर्देश)।",

    // Gut Microbiome & Digestion
    "Slows gastric transit and can trigger post-meal bloating, heaviness, or mild gastric acidity.":
      "पाचन गति को धीमा करता है और खाने के बाद पेट फूलना, भारीपन या हल्की एसिडिटी पैदा कर सकता है।",
    "Prolonged daily intake over 6–24+ months irritates the gut mucosal barrier, lowers beneficial microbiome diversity, and promotes chronic bloating, acidity, and sluggish digestion (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक लगातार रोज़ाना सेवन आंत की सुरक्षात्मक परत को उत्तेजित कर सकता है, अच्छे गट बैक्टीरिया की विविधता घटाता है और पुरानी गैस, एसिडिटी व सुस्त पाचन को बढ़ावा देता है (ICMR-NIN दिशानिर्देश)।",

    // Blood Pressure & Kidneys
    "Low Sodium alert: causes immediate fluid retention, increased thirst, and a transient blood-pressure bump.":
      "कम सोडियम चेतावनी: तुरंत शरीर में पानी रुकने, अधिक प्यास लगने और रक्तचाप में अस्थायी बढ़ोतरी का कारण बनता है।",
    "Daily intake over 6–24+ months drives chronic fluid retention, arterial stiffness, worsening hypertension, and elevated kidney filtration strain—unsuitable for Low Sodium diets (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से लगातार फ्लूइड रिटेंशन, धमनियों की कठोरता, उच्च रक्तचाप और किडनी फ़िल्ट्रेशन पर अतिरिक्त दबाव बढ़ता है—कम सोडियम आहार के लिए अनुपयुक्त (ICMR-NIN दिशानिर्देश)।",
    "Triggers short-term water retention, increased thirst, and mild post-meal blood pressure elevation.":
      "खाने के बाद शरीर में अस्थायी पानी जमाव, प्यास और रक्तचाप में हल्की बढ़ोतरी करता है।",
    "Daily consumption over 6–24+ months contributes to chronic water retention, arterial stiffness, elevated hypertension risk, and added renal filtration workload (ICMR-NIN Guidelines).":
      "6–24+ महीनों तक रोज़ाना सेवन से स्थायी पानी जमाव, धमनियों में जकड़न, हाइपरटेंशन का जोखिम और किडनी पर अतिरिक्त कार्यभार बढ़ता है (ICMR-NIN दिशानिर्देश)।",

    // Child Focus & Neuro-Behavior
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
    // Frequencies
    "Occasional Treat Only (≤ 1–2x / week)":
      "फक्त कधीतरी सेवन (आठवड्यातून ≤ १–२ वेळा)",
    "Limit to Small Portions (2–3x / week)":
      "मर्यादित प्रमाणात सेवन (आठवड्यातून २–३ वेळा)",
    "Suitable for Regular Intake": "नियमित सेवनासाठी योग्य",
    "Back Label Required": "मागील लेबल आवश्यक आहे",

    // Front-Only Messages
    "This front-pack photo contains no nutritional table, no ingredients list, and no front-of-pack health claims to audit. Please upload the back-of-pack nutrition and ingredients photo to generate a clinical FSSAI score.":
      "या फ्रंट-पॅक फोटोमध्ये पोषण तक्ता, घटकांची यादी किंवा कोणताही आरोग्य दावा नाही. क्लिनिकल FSSAI स्कोअर मिळवण्यासाठी कृपया पॅकेटच्या मागील पोषण व घटक यादीचा फोटो अपलोड करा.",
    "Front claims were detected, but nutritional values, ingredients, and FSSAI Red-Hexagon thresholds cannot be verified without uploading the back-of-pack photo.":
      "पुढील दावे आढळले आहेत, परंतु पॅकेटच्या मागील फोटोशिवाय पोषणमूल्ये, घटक आणि FSSAI रेड-हेक्सागॉन मर्यादांची पडताळणी करता येत नाही.",
    "ICMR-NIN Clinical Note: Upload the back-of-pack nutrition facts table and ingredients list to calculate a clinical score and prolonged-use organ impact prediction.":
      "ICMR-NIN क्लिनिकल टीप: क्लिनिकल स्कोअर आणि दीर्घकालीन अवयव-परिणाम तपासण्यासाठी कृपया पॅकेटच्या मागील पोषण तक्ता आणि घटक यादीचा फोटो अपलोड करा.",

    // Disclaimer
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months in the context of overall diet and physical activity, not an occasional single serving.":
      "ICMR-NIN क्लिनिकल टीप: हे निष्कर्ष एखाद्या वेळी खाल्लेल्या एक वेळच्या सेवनाऐवजी ६–२४+ महिने दररोजच्या नियमित सेवनावर आणि एकूण आहार-जीवनशैलीवर आधारित आहेत.",

    // Metabolic & Blood Sugar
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

    // Heart & Cholesterol
    "Increases post-meal lipid load and causes temporary arterial endothelial stiffness during digestion.":
      "सेवनानंतर रक्तातील चरबीचा भार वाढवतो आणि पचनादरम्यान रक्तवाहिन्यांच्या लवचिकतेत तात्पुरती ताठरता आणतो.",
    "Daily consumption over 6–24+ months elevates LDL ('bad') cholesterol, promotes arterial plaque buildup, and adds long-term cardiovascular strain (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनाने LDL ('वाईट') कोलेस्टेरॉल वाढते, रक्तवाहिन्यांमध्ये प्लाक साठतो आणि हृदयावर दीर्घकालीन ताण येतो (ICMR-NIN मार्गदर्शक तत्त्वे).",

    // Gut Microbiome & Digestion
    "Slows gastric transit and can trigger post-meal bloating, heaviness, or mild gastric acidity.":
      "पचनक्रिया मंदावतो आणि खाल्ल्यानंतर पोट फुगणे, जडपणा किंवा सौम्य आम्लपित्त होऊ शकते.",
    "Prolonged daily intake over 6–24+ months irritates the gut mucosal barrier, lowers beneficial microbiome diversity, and promotes chronic bloating, acidity, and sluggish digestion (ICMR-NIN Guidelines).":
      "६–२४+ महिने सतत दररोज सेवनाने आतड्यांच्या आतील आवरणास त्रास होतो, उपयुक्त गट बॅक्टेरियांची विविधता घटते आणि जुनाट गॅस, आम्लपित्त व मंद पचन वाढते (ICMR-NIN मार्गदर्शक तत्त्वे).",

    // Blood Pressure & Kidneys
    "Low Sodium alert: causes immediate fluid retention, increased thirst, and a transient blood-pressure bump.":
      "कमी सोडियम इशारा: तात्काळ शरीरात पाणी साठणे, जास्त तहान लागणे आणि रक्तदाबात तात्पुरती वाढ निर्माण करतो.",
    "Daily intake over 6–24+ months drives chronic fluid retention, arterial stiffness, worsening hypertension, and elevated kidney filtration strain—unsuitable for Low Sodium diets (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनाने कायमस्वरूपी पाणी साठणे, रक्तवाहिन्या कडक होणे, उच्च रक्तदाब वाढणे आणि मूत्रपिंडावर अतिरिक्त ताण येतो—कमी सोडियम आहारासाठी अयोग्य (ICMR-NIN मार्गदर्शक तत्त्वे).",
    "Triggers short-term water retention, increased thirst, and mild post-meal blood pressure elevation.":
      "खाल्ल्यानंतर शरीरात तात्पुरते पाणी साठणे, तहान आणि रक्तदाबात सौम्य वाढ घडवून आणतो.",
    "Daily consumption over 6–24+ months contributes to chronic water retention, arterial stiffness, elevated hypertension risk, and added renal filtration workload (ICMR-NIN Guidelines).":
      "६–२४+ महिने दररोज सेवनामुळे दीर्घकालीन पाणी साठणे, रक्तवाहिन्यांची ताठरता, उच्च रक्तदाबाचा धोका आणि मूत्रपिंडावरील कामाचा भार वाढतो (ICMR-NIN मार्गदर्शक तत्त्वे).",

    // Child Focus & Neuro-Behavior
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

  const dict = STRING_TRANSLATIONS[language];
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
