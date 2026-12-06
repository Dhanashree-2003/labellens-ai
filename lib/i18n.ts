export type Language = "English" | "Hindi" | "Marathi";

export type HealthProfile =
  | "General"
  | "Diabetic"
  | "Low Sodium"
  | "Gym / High Protein"
  | "Kids-Safe";

export type IngredientFilter = "All" | "Avoid" | "Caution" | "Safe";

export const SUPPORTED_LANGUAGES: ReadonlyArray<{
  code: Language;
  htmlLang: "en" | "hi" | "mr";
  nativeLabel: string;
}> = [
  { code: "English", htmlLang: "en", nativeLabel: "English" },
  { code: "Hindi", htmlLang: "hi", nativeLabel: "हिंदी" },
  { code: "Marathi", htmlLang: "mr", nativeLabel: "मराठी" },
];

export const LANGUAGE_HTML_LANG: Record<Language, "en" | "hi" | "mr"> = {
  English: "en",
  Hindi: "hi",
  Marathi: "mr",
};

export interface UiTextDictionary {
  meta: {
    title: string;
    description: string;
  };
  header: {
    subtitle: string;
    statusPill: string;
    languageLabel: string;
    uploadLanguageLabel: string;
    resultsLanguageLabel: string;
    logoutButton: string;
    loggingOut: string;
  };
  hero: {
    title: string;
    subtitleLine1: string;
    subtitleLine2: string;
  };
  profiles: {
    heading: string;
    activeLabel: string;
    badgePrefix: string;
    labels: Record<HealthProfile, string>;
  };
  claimInput: {
    toggleButton: string;
    frontPhotoLabel: string;
    compressing: string;
    frontPackReady: string;
    autoExtractHint: string;
    remove: string;
    uploadFrontImage: string;
    takeLiveFrontPhoto: string;
    frontPreviewAlt: string;
  };
  uploadZone: {
    optimizingTitle: string;
    optimizingSubtitle: string;
    readyBadge: string;
    compressedJpeg: (size: string) => string;
    readabilityHint: string;
    removeRetake: string;
    uploadedPreviewAlt: string;
    dropActiveTitle: string;
    dropIdleTitle: string;
    dropSubtitle: string;
    uploadButton: string;
    cameraButton: string;
  };
  analyze: {
    loading: string;
    idle: string;
    steps: readonly [string, string, string];
  };
  errors: {
    canvasUnavailable: string;
    compressFailed: string;
    processImageFailed: string;
    invalidImageFile: string;
    invalidFrontImage: string;
    frontProcessFailed: string;
    invalidBackImage: string;
    backProcessFailed: string;
    noLabelSelected: string;
    analysisFailed: string;
    genericAnalysisError: string;
    rateLimited: (seconds?: number) => string;
    serviceUnavailableRetrying: string;
    serviceUnavailable: string;
    retryNow: string;
    retryIn: (seconds: number) => string;
  };
  results: {
    sectionAriaLabel: string;
    reAuditingBanner: (langLabel: string) => string;
    cleanlinessScoreLabel: string;
    scoreThemes: {
      clean: string;
      moderate: string;
      avoid: string;
    };
    claimAudit: {
      heading: string;
      verified: string;
      unverified: string;
      deceptive: string;
      misleading: string;
      auditedClaim: (claim: string) => string;
      autoExtracted: string;
    };
    nutrition: {
      calories: string;
      sugar: string;
      sodium: string;
      totalFat: string;
      notListed: string;
      withinLimit: string;
      exceedsHfss: string;
    };
    hiddenSugar: {
      heading: string;
      aliasCount: (count: number) => string;
      detected: (count: number) => string;
      noneDetected: string;
    };
    allergens: {
      heading: string;
      noneFlagged: string;
    };
    insCodes: {
      heading: string;
      foundCount: (count: number) => string;
      noneFound: string;
    };
    ingredients: {
      heading: string;
      subtitle: (profilesText: string) => string;
      filterAriaLabel: string;
      filters: Record<IngredientFilter, string>;
      ratings: {
        avoid: string;
        caution: string;
        safe: string;
      };
      noMatches: (filterLabel: string) => string;
    };
    swaps: {
      heading: string;
      subtitle: string;
      swapNumber: (num: number) => string;
    };
    clinicalEngine: {
      hfssStripLabel: string;
      cardHeading: string;
      verifiedBadge: string;
      indexedBadge: (count: number) => string;
      matchedAdditivesHeading: string;
      noAdditivesMatched: string;
      kidsSafeYes: string;
      kidsSafeNo: string;
      riskHigh: string;
      riskModerate: string;
      riskLow: string;
      allSugarsHeading: string;
      directSugarBadge: (ingredient: string, rank: number) => string;
      hiddenSugarBadge: (ingredient: string, rank: number) => string;
      noSugarsOrSyrups: string;
      top3Heading: string;
      noTop3Flags: string;
      classifiedIngredientsHeading: string;
      positionPrefix: (pos: number) => string;
      auditTrailHeading: string;
      auditColRule: string;
      auditColDetail: string;
      auditColPoints: string;
      finalScoreLabel: string;
    };
    prolongedUse: {
      heading: string;
      subtitle: string;
      frequencyLabel: string;
      triggeredByLabel: string;
      immediateEffectLabel: string;
      longTermImpactLabel: string;
      severityLabels: {
        high: string;
        moderate: string;
        low: string;
      };
      organSystemLabels: {
        "Metabolic & Blood Sugar": string;
        "Heart & Cholesterol": string;
        "Gut Microbiome & Digestion": string;
        "Blood Pressure & Kidneys": string;
        "Child Focus & Neuro-Behavior": string;
      };
    };
    frontOnly: {
      naScore: string;
      unverifiedLabel: string;
      badge: string;
      insufficientDataLabel: string;
      claimsFoundCallout: string;
      noClaimsCallout: string;
      nutrientNotDetected: string;
      unlockEmptyState: string;
      hiddenSugarMissingLabel: string;
      ingredientsMissingLabel: string;
    };
  };
}

export const UI_TEXT: Record<Language, UiTextDictionary> = {
  English: {
    meta: {
      title: "LabelLens AI — Clinical Food Label & Claim Auditor",
      description:
        "Fact-check front-pack food claims against real nutrition and ingredients—personalized for your health goals.",
    },
    header: {
      subtitle: "Clinical Food Label & Claim Auditor",
      statusPill: "FSSAI & ICMR-NIN Clinical Engine",
      languageLabel: "Language",
      uploadLanguageLabel: "Audit Language",
      resultsLanguageLabel: "Report Language",
      logoutButton: "Logout",
      loggingOut: "Logging out...",
    },
    hero: {
      title: "See Past the Packaging.",
      subtitleLine1: "The front says healthy—the back tells the truth.",
      subtitleLine2:
        "Fact-check front-pack hype against real nutrition and ingredients—personalized for your health goals.",
    },
    profiles: {
      heading: "Select Your Health Profiles (Choose one or more)",
      activeLabel: "Active:",
      badgePrefix: "Profile:",
      labels: {
        General: "General",
        Diabetic: "Diabetic",
        "Low Sodium": "Low Sodium",
        "Gym / High Protein": "Gym / High Protein",
        "Kids-Safe": "Kids-Safe",
      },
    },
    claimInput: {
      toggleButton: "+ Fact-Check a Front-of-Pack Claim (Optional)",
      frontPhotoLabel: "Upload Front-Pack Photo",
      compressing: "Optimizing front-pack photo...",
      frontPackReady: "Front Pack Ready",
      autoExtractHint: "AI will auto-extract front claims",
      remove: "Remove",
      uploadFrontImage: "Upload Front Image",
      takeLiveFrontPhoto: "Take Live Front Photo",
      frontPreviewAlt: "Front pack preview",
    },
    uploadZone: {
      optimizingTitle: "Optimizing label image...",
      optimizingSubtitle: "Resizing to max 1400px width for fast analysis",
      readyBadge: "Label Ready for Audit",
      compressedJpeg: (size) => `Compressed JPEG (${size})`,
      readabilityHint:
        "Make sure the ingredients list and nutrition table are sharp and readable, or drag & drop another photo here.",
      removeRetake: "Remove / Retake",
      uploadedPreviewAlt: "Uploaded food label preview",
      dropActiveTitle: "Drop your label photo here",
      dropIdleTitle: "Drag & drop your food label image here",
      dropSubtitle:
        "Upload the back-of-pack ingredients list and nutrition facts. Images are automatically resized & compressed before upload.",
      uploadButton: "Upload / Drop Image",
      cameraButton: "Take Photo",
    },
    analyze: {
      loading: "Auditing Label & Decoding Additives...",
      idle: "Analyze Food Label",
      steps: [
        "Extracting nutrition table...",
        "Cross-checking 124 INS additives...",
        "Evaluating FSSAI Red-Hexagon thresholds...",
      ],
    },
    errors: {
      canvasUnavailable: "Canvas rendering is unavailable in this browser.",
      compressFailed: "Failed to compress the selected image.",
      processImageFailed: "Could not process image.",
      invalidImageFile:
        "Please upload a valid image file (JPEG, PNG, WebP).",
      invalidFrontImage: "Please choose an image file for the front pack.",
      frontProcessFailed: "Could not process the front-pack image.",
      invalidBackImage:
        "Please choose an image file (JPG, PNG, HEIC, or WebP).",
      backProcessFailed: "Could not process that image.",
      noLabelSelected: "Please upload or take a photo of a food label first.",
      analysisFailed: "Label analysis failed. Please try again.",
      genericAnalysisError:
        "Something went wrong while analyzing the label.",
      rateLimited: (seconds) =>
        seconds && seconds > 0
          ? `Gemini API free-tier limit reached (5 requests/min). Please wait ${seconds}s and retry.`
          : "Gemini API free-tier limit reached (5 requests/min). Please wait a moment and retry.",
      serviceUnavailableRetrying:
        "Gemini servers are momentarily busy—retrying automatically...",
      serviceUnavailable:
        "Gemini servers are momentarily busy due to high demand. Please try again in a few seconds.",
      retryNow: "Retry Now",
      retryIn: (seconds) => `Retry in ${seconds}s`,
    },
    results: {
      sectionAriaLabel: "Label Analysis Results",
      reAuditingBanner: (langLabel) =>
        `Re-auditing food label in ${langLabel}...`,
      cleanlinessScoreLabel: "Cleanliness Score",
      scoreThemes: {
        clean: "Clean Choice",
        moderate: "Moderate Caution",
        avoid: "Ultra-Processed / Avoid",
      },
      claimAudit: {
        heading: "Front-of-Pack Health-Washing Audit",
        verified: "Verified Claim",
        unverified: "Unverified Claim",
        deceptive: "Deceptive Claim",
        misleading: "Misleading Claim",
        auditedClaim: (claim) => `Audited Claim: “${claim}”`,
        autoExtracted: "Auto-extracted from front-pack photo",
      },
      nutrition: {
        calories: "Calories",
        sugar: "Sugar",
        sodium: "Sodium",
        totalFat: "Total Fat",
        notListed: "Not Listed",
        withinLimit: "Within FSSAI Limit",
        exceedsHfss: "Exceeds HFSS Limit",
      },
      hiddenSugar: {
        heading: "Hidden Sugar Trap Counter",
        aliasCount: (count) => `${count} ${count === 1 ? "Alias" : "Aliases"}`,
        detected: (count) =>
          `Detected ${count} disguised or added sugar source(s) (such as syrups, maltodextrin, or dextrose) in the ingredient list.`,
        noneDetected: "No hidden sugar aliases detected in this ingredient list.",
      },
      allergens: {
        heading: "Allergens Flagged",
        noneFlagged: "No major allergens explicitly flagged.",
      },
      insCodes: {
        heading: "Decoded FSSAI / INS Additives",
        foundCount: (count) => `${count} Found`,
        noneFound: "No FSSAI INS additive codes were found on this label.",
      },
      ingredients: {
        heading: "Ingredient Breakdown",
        subtitle: (profilesText) =>
          `Plain-language assessment tailored to ${profilesText}`,
        filterAriaLabel: "Filter ingredients by safety rating",
        filters: {
          All: "All",
          Avoid: "Avoid",
          Caution: "Caution",
          Safe: "Safe",
        },
        ratings: {
          avoid: "Avoid",
          caution: "Caution",
          safe: "Safe",
        },
        noMatches: (filterLabel) =>
          `No ingredients match the “${filterLabel}” filter.`,
      },
      swaps: {
        heading: "3 Healthier Everyday Swaps",
        subtitle: "Cleaner alternatives aligned with your health goals",
        swapNumber: (num) => `Swap #${num}`,
      },
      clinicalEngine: {
        hfssStripLabel: "FSSAI Red-Hexagon HFSS Warning",
        cardHeading: "Deterministic Clinical & FSSAI Rule Breakdown",
        verifiedBadge: "Verified by Deterministic FSSAI & HFSS Engine",
        indexedBadge: (count) => `${count} Indian FSSAI Additives Indexed`,
        matchedAdditivesHeading: "Matched FSSAI INS Additives",
        noAdditivesMatched:
          "No regulated INS additives from the FSSAI registry were detected in the ingredient list.",
        kidsSafeYes: "Kids-Safe",
        kidsSafeNo: "Not Kids-Safe",
        riskHigh: "High Risk",
        riskModerate: "Moderate Risk",
        riskLow: "Low Risk",
        allSugarsHeading: "ALL SUGARS & SYRUPS DETECTED",
        directSugarBadge: (ingredient, rank) =>
          `${ingredient} — Direct Added Sugar (Rank #${rank})`,
        hiddenSugarBadge: (ingredient, rank) =>
          `${ingredient} — Hidden Syrup Alias (Rank #${rank})`,
        noSugarsOrSyrups: "No added sugars or syrup aliases detected",
        top3Heading: "Top-3 Ingredient Order Flags",
        noTop3Flags:
          "No added sugar, hidden sugar/syrup, refined flour (maida), or palm oil detected in the top 3 ingredients.",
        classifiedIngredientsHeading: "Classified Ingredients (#1–#N by Weight)",
        positionPrefix: (pos) => `#${pos} by weight`,
        auditTrailHeading: "Score Computation Audit Trail (0–100)",
        auditColRule: "Clinical Rule",
        auditColDetail: "Observation",
        auditColPoints: "Points",
        finalScoreLabel: "Final Deterministic Score",
      },
      prolongedUse: {
        heading: "Prolonged Use: Long-Term Body Impact",
        subtitle:
          "Organ-system projection for habitual daily intake over 6–24+ months",
        frequencyLabel: "Recommended Consumption Frequency:",
        triggeredByLabel: "Triggered By",
        immediateEffectLabel: "Immediate Effect",
        longTermImpactLabel: "Prolonged Daily Use (6–24 Months)",
        severityLabels: {
          high: "High Risk",
          moderate: "Moderate Risk",
          low: "Low / Safe",
        },
        organSystemLabels: {
          "Metabolic & Blood Sugar": "Metabolic & Blood Sugar",
          "Heart & Cholesterol": "Heart & Cholesterol",
          "Gut Microbiome & Digestion": "Gut Microbiome & Digestion",
          "Blood Pressure & Kidneys": "Blood Pressure & Kidneys",
          "Child Focus & Neuro-Behavior": "Child Focus & Neuro-Behavior",
        },
      },
      frontOnly: {
        naScore: "N/A",
        unverifiedLabel: "Unverified",
        badge: "⚠ Front-of-Pack Photo Only (Back Label Missing)",
        insufficientDataLabel: "Insufficient Label Data",
        claimsFoundCallout:
          "⚠ Front claims detected, but nutritional values, ingredients, and FSSAI Red-Hexagon thresholds cannot be verified without uploading the back-of-pack photo.",
        noClaimsCallout:
          "⚠ This front-pack image states no nutrition facts, ingredients, or health claims. Please upload the back-of-pack nutrition & ingredients photo to run a clinical FSSAI audit.",
        nutrientNotDetected: "Not Detected (Upload Back Photo)",
        unlockEmptyState:
          "Upload back-of-pack ingredients & nutrition table to unlock organ-system impact analysis",
        hiddenSugarMissingLabel:
          "Upload back-of-pack photo to scan for hidden sugars.",
        ingredientsMissingLabel:
          "No ingredients list visible in this photo. Upload the back-of-pack photo to audit ingredients.",
      },
    },
  },

  Hindi: {
    meta: {
      title: "LabelLens AI — क्लिनिकल फ़ूड लेबल और दावा ऑडिटर",
      description:
        "पैकेट के सामने किए गए दावों की असली पोषण और सामग्री से जांच करें—आपके स्वास्थ्य लक्ष्यों के अनुसार।",
    },
    header: {
      subtitle: "क्लिनिकल फ़ूड लेबल और दावा ऑडिटर",
      statusPill: "FSSAI और ICMR-NIN क्लिनिकल इंजन",
      languageLabel: "भाषा",
      uploadLanguageLabel: "ऑडिट भाषा",
      resultsLanguageLabel: "रिपोर्ट की भाषा",
      logoutButton: "लॉगआउट",
      loggingOut: "लॉगआउट हो रहा है...",
    },
    hero: {
      title: "पैकेजिंग के पीछे का सच जानें।",
      subtitleLine1: "सामने लिखा है हेल्दी—पीछे छिपा है असली सच।",
      subtitleLine2:
        "पैकेट के आगे के दावों को असली पोषण और सामग्री से परखें—आपके स्वास्थ्य लक्ष्यों के अनुसार।",
    },
    profiles: {
      heading: "अपनी स्वास्थ्य प्रोफ़ाइल चुनें (एक या अधिक चुनें)",
      activeLabel: "सक्रिय:",
      badgePrefix: "प्रोफ़ाइल:",
      labels: {
        General: "सामान्य",
        Diabetic: "मधुमेह (डायबिटिक)",
        "Low Sodium": "कम सोडियम",
        "Gym / High Protein": "जिम / हाई प्रोटीन",
        "Kids-Safe": "बच्चों के लिए सुरक्षित",
      },
    },
    claimInput: {
      toggleButton: "+ फ्रंट-ऑफ़-पैक दावे की जांच करें (वैकल्पिक)",
      frontPhotoLabel: "फ्रंट पैक की फ़ोटो अपलोड करें",
      compressing: "फ्रंट-पैक फ़ोटो को ऑप्टिमाइज़ किया जा रहा है...",
      frontPackReady: "फ्रंट पैक तैयार है",
      autoExtractHint: "AI फ्रंट दावों को अपने आप पढ़ लेगा",
      remove: "हटाएं",
      uploadFrontImage: "फ्रंट इमेज अपलोड करें",
      takeLiveFrontPhoto: "लाइव फ्रंट फ़ोटो लें",
      frontPreviewAlt: "फ्रंट पैक पूर्वावलोकन",
    },
    uploadZone: {
      optimizingTitle: "लेबल इमेज को ऑप्टिमाइज़ किया जा रहा है...",
      optimizingSubtitle: "तेज़ विश्लेषण के लिए अधिकतम 1400px चौड़ाई में बदला जा रहा है",
      readyBadge: "लेबल ऑडिट के लिए तैयार है",
      compressedJpeg: (size) => `कम्प्रेस्ड JPEG (${size})`,
      readabilityHint:
        "सुनिश्चित करें कि सामग्री की सूची और पोषण तालिका साफ़ और पढ़ने योग्य हो, या यहां दूसरी फ़ोटो ड्रैग और ड्रॉप करें।",
      removeRetake: "हटाएं / दोबारा लें",
      uploadedPreviewAlt: "अपलोड किया गया फ़ूड लेबल पूर्वावलोकन",
      dropActiveTitle: "अपना लेबल फ़ोटो यहां छोड़ें",
      dropIdleTitle: "अपना फ़ूड लेबल इमेज यहां ड्रैग और ड्रॉप करें",
      dropSubtitle:
        "पैकेट के पीछे की सामग्री सूची और पोषण जानकारी अपलोड करें। अपलोड से पहले इमेज अपने आप रीसाइज़ और कम्प्रेस हो जाती हैं।",
      uploadButton: "इमेज अपलोड / ड्रॉप करें",
      cameraButton: "फ़ोटो खींचें",
    },
    analyze: {
      loading: "लेबल का ऑडिट और एडिटिव्स डिकोड हो रहे हैं...",
      idle: "फ़ूड लेबल का विश्लेषण करें",
      steps: [
        "पोषण तालिका निकाली जा रही है...",
        "124 INS एडिटिव्स की जांच हो रही है...",
        "FSSAI रेड-हेक्सागोन सीमाओं का मूल्यांकन...",
      ],
    },
    errors: {
      canvasUnavailable: "इस ब्राउज़र में कैनवास रेंडरिंग उपलब्ध नहीं है।",
      compressFailed: "चुनी गई इमेज को कम्प्रेस करने में विफल।",
      processImageFailed: "इमेज को प्रोसेस नहीं किया जा सका।",
      invalidImageFile:
        "कृपया एक मान्य इमेज फ़ाइल (JPEG, PNG, WebP) अपलोड करें।",
      invalidFrontImage: "कृपया फ्रंट पैक के लिए एक इमेज फ़ाइल चुनें।",
      frontProcessFailed: "फ्रंट-पैक इमेज को प्रोसेस नहीं किया जा सका।",
      invalidBackImage:
        "कृपया एक इमेज फ़ाइल (JPG, PNG, HEIC, या WebP) चुनें।",
      backProcessFailed: "उस इमेज को प्रोसेस नहीं किया जा सका।",
      noLabelSelected: "कृपया पहले फ़ूड लेबल की फ़ोटो अपलोड करें या खींचें।",
      analysisFailed: "लेबल विश्लेषण विफल रहा। कृपया पुनः प्रयास करें।",
      genericAnalysisError: "लेबल का विश्लेषण करते समय कुछ गड़बड़ हो गई।",
      rateLimited: (seconds) =>
        seconds && seconds > 0
          ? `Gemini API की फ़्री-टियर सीमा (5 अनुरोध/मिनट) पूरी हो गई है। कृपया ${seconds} सेकंड प्रतीक्षा करें और पुनः प्रयास करें।`
          : "Gemini API की फ़्री-टियर सीमा (5 अनुरोध/मिनट) पूरी हो गई है। कृपया थोड़ी देर बाद पुनः प्रयास करें।",
      serviceUnavailableRetrying:
        "Gemini सर्वर अभी व्यस्त हैं—अपने आप पुनः प्रयास किया जा रहा है...",
      serviceUnavailable:
        "अधिक लोड के कारण Gemini सर्वर अभी व्यस्त हैं। कृपया कुछ सेकंड बाद पुनः प्रयास करें।",
      retryNow: "अभी पुनः प्रयास करें",
      retryIn: (seconds) => `${seconds} सेकंड में पुनः प्रयास करें`,
    },
    results: {
      sectionAriaLabel: "लेबल विश्लेषण परिणाम",
      reAuditingBanner: (langLabel) =>
        `${langLabel} में फ़ूड लेबल का पुनः ऑडिट किया जा रहा है...`,
      cleanlinessScoreLabel: "स्वच्छता स्कोर",
      scoreThemes: {
        clean: "स्वच्छ विकल्प",
        moderate: "मध्यम सावधानी",
        avoid: "अत्यधिक प्रोसेस्ड / बचें",
      },
      claimAudit: {
        heading: "फ्रंट-ऑफ़-पैक हेल्थ-वॉशिंग ऑडिट",
        verified: "सत्यापित दावा",
        unverified: "असत्यापित दावा",
        deceptive: "भ्रामक / झूठा दावा",
        misleading: "गुमराह करने वाला दावा",
        auditedClaim: (claim) => `जांचा गया दावा: “${claim}”`,
        autoExtracted: "फ्रंट-पैक फ़ोटो से स्वतः निकाला गया",
      },
      nutrition: {
        calories: "कैलोरी",
        sugar: "शुगर (चीनी)",
        sodium: "सोडियम",
        totalFat: "कुल फैट",
        notListed: "सूचीबद्ध नहीं",
        withinLimit: "FSSAI सीमा के भीतर",
        exceedsHfss: "HFSS सीमा से अधिक",
      },
      hiddenSugar: {
        heading: "छिपी हुई शुगर काउंटर",
        aliasCount: (count) => `${count} छिपे नाम`,
        detected: (count) =>
          `सामग्री सूची में ${count} छिपे या अतिरिक्त शुगर स्रोत (जैसे सिरप, माल्टोडेक्सट्रिन, या डेक्सट्रोज़) पाए गए।`,
        noneDetected: "इस सामग्री सूची में कोई छिपा हुआ शुगर नाम नहीं मिला।",
      },
      allergens: {
        heading: "चिह्नित एलर्जेन",
        noneFlagged: "कोई प्रमुख एलर्जेन स्पष्ट रूप से चिह्नित नहीं है।",
      },
      insCodes: {
        heading: "डिकोड किए गए FSSAI / आईएनएस एडिटिव्स",
        foundCount: (count) => `${count} मिले`,
        noneFound: "इस लेबल पर कोई FSSAI आईएनएस एडिटिव कोड नहीं मिला।",
      },
      ingredients: {
        heading: "सामग्री का विश्लेषण",
        subtitle: (profilesText) =>
          `${profilesText} के अनुसार सरल भाषा में मूल्यांकन`,
        filterAriaLabel: "सुरक्षा रेटिंग के अनुसार सामग्री फ़िल्टर करें",
        filters: {
          All: "सभी",
          Avoid: "बचें",
          Caution: "सावधानी",
          Safe: "सुरक्षित",
        },
        ratings: {
          avoid: "बचें",
          caution: "सावधानी",
          safe: "सुरक्षित",
        },
        noMatches: (filterLabel) =>
          `“${filterLabel}” फ़िल्टर से कोई सामग्री मेल नहीं खाती।`,
      },
      swaps: {
        heading: "3 स्वास्थ्यवर्धक दैनिक विकल्प",
        subtitle: "आपके स्वास्थ्य लक्ष्यों के अनुरूप बेहतर विकल्प",
        swapNumber: (num) => `विकल्प #${num}`,
      },
      clinicalEngine: {
        hfssStripLabel: "FSSAI रेड-हेक्सागोन HFSS चेतावनी",
        cardHeading: "नियतात्मक क्लिनिकल और FSSAI नियम विश्लेषण",
        verifiedBadge: "Verified by Deterministic FSSAI & HFSS Engine",
        indexedBadge: (count) => `${count} Indian FSSAI Additives Indexed`,
        matchedAdditivesHeading: "पहचाने गए FSSAI INS एडिटिव्स",
        noAdditivesMatched:
          "सामग्री सूची में FSSAI रजिस्ट्री का कोई विनियमित INS एडिटिव नहीं मिला।",
        kidsSafeYes: "बच्चों के लिए सुरक्षित",
        kidsSafeNo: "बच्चों के लिए असुरक्षित",
        riskHigh: "उच्च जोखिम",
        riskModerate: "मध्यम जोखिम",
        riskLow: "कम जोखिम",
        allSugarsHeading: "सभी पहचानी गई शुगर और सिरप",
        directSugarBadge: (ingredient, rank) =>
          `${ingredient} — सीधी अतिरिक्त शुगर (रैंक #${rank})`,
        hiddenSugarBadge: (ingredient, rank) =>
          `${ingredient} — छिपा हुआ सिरप/शुगर नाम (रैंक #${rank})`,
        noSugarsOrSyrups: "कोई अतिरिक्त शुगर या सिरप नाम नहीं मिला",
        top3Heading: "शीर्ष-3 सामग्री क्रम चेतावनी",
        noTop3Flags:
          "शीर्ष 3 सामग्रियों में कोई अतिरिक्त शुगर, छिपा सिरप, मैदा या पाम ऑयल नहीं मिला।",
        classifiedIngredientsHeading: "वज़न के अनुसार वर्गीकृत सामग्री (#1–#N)",
        positionPrefix: (pos) => `वज़न के अनुसार #${pos}`,
        auditTrailHeading: "स्कोर गणना ऑडिट तालिका (0–100)",
        auditColRule: "क्लिनिकल नियम",
        auditColDetail: "विवरण",
        auditColPoints: "अंक",
        finalScoreLabel: "अंतिम नियतात्मक स्कोर",
      },
      prolongedUse: {
        heading: "दीर्घकालिक उपयोग: शरीर पर असर",
        subtitle:
          "6–24+ महीनों तक रोज़ाना नियमित सेवन का अंग-तंत्रवार क्लिनिकल प्रभाव",
        frequencyLabel: "अनुशंसित सेवन आवृत्ति:",
        triggeredByLabel: "पैकेट के मुख्य कारण",
        immediateEffectLabel: "तात्कालिक प्रभाव",
        longTermImpactLabel: "नियमित दैनिक उपयोग (6–24 महीने)",
        severityLabels: {
          high: "उच्च जोखिम",
          moderate: "मध्यम जोखिम",
          low: "कम / सुरक्षित",
        },
        organSystemLabels: {
          "Metabolic & Blood Sugar": "चयापचय और ब्लड शुगर",
          "Heart & Cholesterol": "हृदय और कोलेस्ट्रॉल",
          "Gut Microbiome & Digestion": "गट माइक्रोबायोम और पाचन",
          "Blood Pressure & Kidneys": "रक्तचाप और किडनी",
          "Child Focus & Neuro-Behavior": "बच्चों का ध्यान और व्यवहार",
        },
      },
      frontOnly: {
        naScore: "N/A",
        unverifiedLabel: "असत्यापित",
        badge: "⚠ केवल फ्रंट-ऑफ़-पैक फ़ोटो (पीछे का लेबल उपलब्ध नहीं)",
        insufficientDataLabel: "अपर्याप्त लेबल डेटा",
        claimsFoundCallout:
          "⚠ फ्रंट दावे मिले हैं, लेकिन पैकेट के पीछे की फ़ोटो अपलोड किए बिना पोषण मान, सामग्री और FSSAI रेड-हेक्सागोन सीमाओं की पुष्टि नहीं की जा सकती।",
        noClaimsCallout:
          "⚠ इस फ्रंट-पैक फ़ोटो में कोई पोषण जानकारी, सामग्री सूची या स्वास्थ्य दावा नहीं है। क्लिनिकल FSSAI ऑडिट चलाने के लिए कृपया पैकेट के पीछे की पोषण और सामग्री फ़ोटो अपलोड करें।",
        nutrientNotDetected: "नहीं मिला (पीछे की फ़ोटो अपलोड करें)",
        unlockEmptyState:
          "अंग-तंत्र प्रभाव विश्लेषण और स्कोर ऑडिट देखने के लिए पैकेट के पीछे की सामग्री व पोषण तालिका अपलोड करें",
        hiddenSugarMissingLabel:
          "छिपी हुई शुगर की जांच के लिए पैकेट के पीछे की फ़ोटो अपलोड करें।",
        ingredientsMissingLabel:
          "इस फ़ोटो में सामग्री सूची दिखाई नहीं दे रही है। सामग्री ऑडिट के लिए पैकेट के पीछे की फ़ोटो अपलोड करें।",
      },
    },
  },

  Marathi: {
    meta: {
      title: "LabelLens AI — क्लिनिकल फूड लेबल आणि दावा ऑडिटर",
      description:
        "पॅकेटच्या पुढील दाव्यांची खरी पोषणमूल्ये आणि घटकांशी पडताळणी करा—तुमच्या आरोग्य उद्दिष्टांनुसार.",
    },
    header: {
      subtitle: "क्लिनिकल फूड लेबल आणि दावा ऑडिटर",
      statusPill: "FSSAI आणि ICMR-NIN क्लिनिकल इंजिन",
      languageLabel: "भाषा",
      uploadLanguageLabel: "ऑडिट भाषा",
      resultsLanguageLabel: "अहवालाची भाषा",
      logoutButton: "लॉगआउट",
      loggingOut: "लॉगआउट होत आहे...",
    },
    hero: {
      title: "पॅकेजिंगच्या पलीकडचे सत्य पहा.",
      subtitleLine1: "पुढे लिहिलेले असते हेल्दी—मागे लपलेले असते खरे सत्य.",
      subtitleLine2:
        "पॅकेटच्या पुढील दाव्यांची खरी पोषणमूल्ये आणि घटकांशी पडताळणी करा—तुमच्या आरोग्य उद्दिष्टांनुसार.",
    },
    profiles: {
      heading: "तुमची आरोग्य प्रोफाइल निवडा (एक किंवा अधिक निवडा)",
      activeLabel: "सक्रिय:",
      badgePrefix: "प्रोफाइल:",
      labels: {
        General: "सामान्य",
        Diabetic: "मधुमेह (डायबिटिक)",
        "Low Sodium": "कमी सोडियम",
        "Gym / High Protein": "जिम / हाय प्रोटीन",
        "Kids-Safe": "लहान मुलांसाठी सुरक्षित",
      },
    },
    claimInput: {
      toggleButton: "+ फ्रंट-ऑफ-पॅक दाव्याची पडताळणी करा (ऐच्छिक)",
      frontPhotoLabel: "फ्रंट पॅकचा फोटो अपलोड करा",
      compressing: "फ्रंट-पॅक फोटो ऑप्टिमाइझ होत आहे...",
      frontPackReady: "फ्रंट पॅक तयार आहे",
      autoExtractHint: "AI पुढील दावे आपोआप वाचेल",
      remove: "काढा",
      uploadFrontImage: "फ्रंट इमेज अपलोड करा",
      takeLiveFrontPhoto: "थेट फ्रंट फोटो घ्या",
      frontPreviewAlt: "फ्रंट पॅक पूर्वावलोकन",
    },
    uploadZone: {
      optimizingTitle: "लेबल इमेज ऑप्टिमाइझ होत आहे...",
      optimizingSubtitle: "जलद विश्लेषणासाठी कमाल 1400px रुंदीत रूपांतरित होत आहे",
      readyBadge: "लेबल ऑडिटसाठी तयार आहे",
      compressedJpeg: (size) => `कम्प्रेस्ड JPEG (${size})`,
      readabilityHint:
        "घटकांची यादी आणि पोषण तक्ता स्पष्ट व वाचण्यायोग्य असल्याची खात्री करा, किंवा येथे दुसरा फोटो ड्रॅग आणि ड्रॉप करा.",
      removeRetake: "काढा / पुन्हा घ्या",
      uploadedPreviewAlt: "अपलोड केलेल्या फूड लेबलचे पूर्वावलोकन",
      dropActiveTitle: "तुमचा लेबल फोटो येथे सोडा",
      dropIdleTitle: "तुमची फूड लेबल इमेज येथे ड्रॅग आणि ड्रॉप करा",
      dropSubtitle:
        "पॅकेटच्या मागील घटकांची यादी आणि पोषण माहिती अपलोड करा. अपलोडपूर्वी इमेज आपोआप रीसाइज आणि कम्प्रेस केल्या जातात.",
      uploadButton: "इमेज अपलोड / ड्रॉप करा",
      cameraButton: "फोटो घ्या",
    },
    analyze: {
      loading: "लेबल ऑडिट आणि अ‍ॅडिटिव्ह्ज डिकोड होत आहेत...",
      idle: "फूड लेबलचे विश्लेषण करा",
      steps: [
        "पोषण तक्ता काढला जात आहे...",
        "१२४ INS अ‍ॅडिटिव्ह्ज तपासले जात आहेत...",
        "FSSAI रेड-हेक्सागॉन मर्यादांचे मूल्यांकन...",
      ],
    },
    errors: {
      canvasUnavailable: "या ब्राउझरमध्ये कॅनव्हास रेंडरिंग उपलब्ध नाही.",
      compressFailed: "निवडलेली इमेज कम्प्रेस करता आली नाही.",
      processImageFailed: "इमेजवर प्रक्रिया करता आली नाही.",
      invalidImageFile:
        "कृपया वैध इमेज फाइल (JPEG, PNG, WebP) अपलोड करा.",
      invalidFrontImage: "कृपया फ्रंट पॅकसाठी एक इमेज फाइल निवडा.",
      frontProcessFailed: "फ्रंट-पॅक इमेजवर प्रक्रिया करता आली नाही.",
      invalidBackImage:
        "कृपया एक इमेज फाइल (JPG, PNG, HEIC, किंवा WebP) निवडा.",
      backProcessFailed: "त्या इमेजवर प्रक्रिया करता आली नाही.",
      noLabelSelected: "कृपया आधी फूड लेबलचा फोटो अपलोड करा किंवा घ्या.",
      analysisFailed: "लेबल विश्लेषण अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.",
      genericAnalysisError: "लेबलचे विश्लेषण करताना काहीतरी चूक झाली.",
      rateLimited: (seconds) =>
        seconds && seconds > 0
          ? `Gemini API ची मोफत मर्यादा (५ विनंत्या/मिनिट) पूर्ण झाली आहे. कृपया ${seconds} सेकंद थांबा आणि पुन्हा प्रयत्न करा.`
          : "Gemini API ची मोफत मर्यादा (५ विनंत्या/मिनिट) पूर्ण झाली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.",
      serviceUnavailableRetrying:
        "Gemini सर्व्हर सध्या व्यस्त आहेत—आपोआप पुन्हा प्रयत्न करत आहे...",
      serviceUnavailable:
        "अतिरिक्त ताणामुळे Gemini सर्व्हर सध्या व्यस्त आहेत. कृपया काही सेकंदांनी पुन्हा प्रयत्न करा.",
      retryNow: "आता पुन्हा प्रयत्न करा",
      retryIn: (seconds) => `${seconds} सेकंदांत पुन्हा प्रयत्न करा`,
    },
    results: {
      sectionAriaLabel: "लेबल विश्लेषण निकाल",
      reAuditingBanner: (langLabel) =>
        `${langLabel} मध्ये फूड लेबलचे पुन्हा ऑडिट केले जात आहे...`,
      cleanlinessScoreLabel: "स्वच्छता स्कोअर",
      scoreThemes: {
        clean: "स्वच्छ पर्याय",
        moderate: "मध्यम काळजी",
        avoid: "अति-प्रक्रिया केलेले / टाळा",
      },
      claimAudit: {
        heading: "फ्रंट-ऑफ-पॅक हेल्थ-वॉशिंग ऑडिट",
        verified: "प्रमाणित दावा",
        unverified: "अप्रमाणित दावा",
        deceptive: "फसवा दावा",
        misleading: "दिशाभूल करणारा दावा",
        auditedClaim: (claim) => `तपासलेला दावा: “${claim}”`,
        autoExtracted: "फ्रंट-पॅक फोटोमधून आपोआप काढलेला",
      },
      nutrition: {
        calories: "कॅलरीज",
        sugar: "साखर",
        sodium: "सोडियम",
        totalFat: "एकूण फॅट",
        notListed: "नमूद नाही",
        withinLimit: "FSSAI मर्यादेत",
        exceedsHfss: "HFSS मर्यादेपेक्षा जास्त",
      },
      hiddenSugar: {
        heading: "लपलेली साखर मोजणी",
        aliasCount: (count) => `${count} लपलेले नाव${count === 1 ? "" : "े"}`,
        detected: (count) =>
          `घटक यादीत ${count} लपलेले किंवा अतिरिक्त साखरेचे स्रोत (जसे की सिरप, माल्टोडेक्स्ट्रिन, किंवा डेक्स्ट्रोज) आढळले.`,
        noneDetected: "या घटक यादीत कोणतेही लपलेले साखरेचे नाव आढळले नाही.",
      },
      allergens: {
        heading: "नोंदवलेले अ‍ॅलर्जी घटक",
        noneFlagged: "कोणतेही प्रमुख अ‍ॅलर्जी घटक स्पष्टपणे नोंदवलेले नाहीत.",
      },
      insCodes: {
        heading: "डिकोड केलेले FSSAI / आयएनएस अ‍ॅडिटिव्ह्ज",
        foundCount: (count) => `${count} आढळले`,
        noneFound: "या लेबलवर कोणतेही FSSAI आयएनएस अ‍ॅडिटिव्ह कोड आढळले नाहीत.",
      },
      ingredients: {
        heading: "घटकांचे सविस्तर विश्लेषण",
        subtitle: (profilesText) =>
          `${profilesText} नुसार सोप्या भाषेत मूल्यांकन`,
        filterAriaLabel: "सुरक्षा रेटिंगनुसार घटक फिल्टर करा",
        filters: {
          All: "सर्व",
          Avoid: "टाळा",
          Caution: "काळजी घ्या",
          Safe: "सुरक्षित",
        },
        ratings: {
          avoid: "टाळा",
          caution: "काळजी घ्या",
          safe: "सुरक्षित",
        },
        noMatches: (filterLabel) =>
          `“${filterLabel}” फिल्टरशी जुळणारे कोणतेही घटक नाहीत.`,
      },
      swaps: {
        heading: "३ आरोग्यदायी दैनंदिन पर्याय",
        subtitle: "तुमच्या आरोग्य उद्दिष्टांशी सुसंगत स्वच्छ पर्याय",
        swapNumber: (num) => `पर्याय #${num}`,
      },
      clinicalEngine: {
        hfssStripLabel: "FSSAI रेड-हेक्सागॉन HFSS चेतावणी",
        cardHeading: "नियतात्मक क्लिनिकल आणि FSSAI नियम विश्लेषण",
        verifiedBadge: "Verified by Deterministic FSSAI & HFSS Engine",
        indexedBadge: (count) => `${count} Indian FSSAI Additives Indexed`,
        matchedAdditivesHeading: "आढळलेले FSSAI INS अ‍ॅडिटिव्ह्ज",
        noAdditivesMatched:
          "घटक यादीत FSSAI नोंदणीतील कोणतेही नियंत्रित INS अ‍ॅडिटिव्ह आढळले नाहीत.",
        kidsSafeYes: "मुलांसाठी सुरक्षित",
        kidsSafeNo: "मुलांसाठी असुरक्षित",
        riskHigh: "उच्च धोका",
        riskModerate: "मध्यम धोका",
        riskLow: "कमी धोका",
        allSugarsHeading: "सर्व आढळलेली साखर आणि सिरप",
        directSugarBadge: (ingredient, rank) =>
          `${ingredient} — थेट अतिरिक्त साखर (क्रम #${rank})`,
        hiddenSugarBadge: (ingredient, rank) =>
          `${ingredient} — लपलेले सिरप/साखर नाव (क्रम #${rank})`,
        noSugarsOrSyrups: "कोणतीही अतिरिक्त साखर किंवा सिरप आढळले नाही",
        top3Heading: "पहिले-३ घटक क्रम चेतावणी",
        noTop3Flags:
          "पहिल्या ३ घटकांमध्ये थेट साखर, लपलेले सिरप, मैदा किंवा पाम तेल आढळले नाही.",
        classifiedIngredientsHeading: "वजनानुसार वर्गीकृत घटक (#1–#N)",
        positionPrefix: (pos) => `वजनानुसार #${pos}`,
        auditTrailHeading: "स्कोअर मोजणी ऑडिट तक्ता (0–100)",
        auditColRule: "क्लिनिकल नियम",
        auditColDetail: "तपशील",
        auditColPoints: "गुण",
        finalScoreLabel: "अंतिम नियतात्मक स्कोअर",
      },
      prolongedUse: {
        heading: "दीर्घकालीन वापर: शरीरावरील परिणाम",
        subtitle:
          "६–२४+ महिने दररोजच्या नियमित सेवनाचा अवयव-संस्थांवर होणारा परिणाम",
        frequencyLabel: "शिफारस केलेली सेवन वारंवारता:",
        triggeredByLabel: "पॅकेटमधील मुख्य कारणे",
        immediateEffectLabel: "तात्काळ परिणाम",
        longTermImpactLabel: "दररोजचा दीर्घकालीन वापर (६–२४ महिने)",
        severityLabels: {
          high: "उच्च धोका",
          moderate: "मध्यम धोका",
          low: "कमी / सुरक्षित",
        },
        organSystemLabels: {
          "Metabolic & Blood Sugar": "चयापचय आणि रक्तातील साखर",
          "Heart & Cholesterol": "हृदय आणि कोलेस्टेरॉल",
          "Gut Microbiome & Digestion": "गट मायक्रोबायोम आणि पचन",
          "Blood Pressure & Kidneys": "रक्तदाब आणि मूत्रपिंड",
          "Child Focus & Neuro-Behavior": "मुलांची एकाग्रता आणि वर्तन",
        },
      },
      frontOnly: {
        naScore: "N/A",
        unverifiedLabel: "अप्रमाणित",
        badge: "⚠ फक्त फ्रंट-ऑफ-पॅक फोटो (मागील लेबल उपलब्ध नाही)",
        insufficientDataLabel: "अपुरा लेबल डेटा",
        claimsFoundCallout:
          "⚠ पुढील दावे आढळले आहेत, परंतु पॅकेटच्या मागील फोटोशिवाय पोषणमूल्ये, घटक आणि FSSAI रेड-हेक्सागॉन मर्यादांची पडताळणी करता येत नाही.",
        noClaimsCallout:
          "⚠ या फ्रंट-पॅक फोटोमध्ये पोषणमूल्ये, घटकांची यादी किंवा आरोग्य दावे नाहीत. क्लिनिकल FSSAI ऑडिट करण्यासाठी कृपया पॅकेटच्या मागील पोषण व घटक यादीचा फोटो अपलोड करा.",
        nutrientNotDetected: "आढळले नाही (मागील फोटो अपलोड करा)",
        unlockEmptyState:
          "अवयव-संस्था परिणाम विश्लेषण आणि स्कोअर ऑडिट पाहण्यासाठी पॅकेटच्या मागील घटक व पोषण तक्ता अपलोड करा",
        hiddenSugarMissingLabel:
          "लपलेली साखर तपासण्यासाठी पॅकेटच्या मागील फोटो अपलोड करा.",
        ingredientsMissingLabel:
          "या फोटोमध्ये घटकांची यादी दिसत नाही. घटक ऑडिटसाठी पॅकेटच्या मागील फोटो अपलोड करा.",
      },
    },
  },
};

export function normalizeLanguage(value: unknown): Language {
  if (typeof value !== "string") return "English";
  const trimmed = value.trim();
  const normalized = trimmed.toLowerCase();
  if (
    normalized === "hindi" ||
    normalized === "hi" ||
    trimmed === "हिंदी" ||
    trimmed === "हिन्दी"
  ) {
    return "Hindi";
  }
  if (normalized === "marathi" || normalized === "mr" || trimmed === "मराठी") {
    return "Marathi";
  }
  return "English";
}

export function isSupportedLanguage(value: unknown): value is Language {
  return value === "English" || value === "Hindi" || value === "Marathi";
}

export function getLanguageNativeLabel(lang: Language): string {
  return (
    SUPPORTED_LANGUAGES.find((entry) => entry.code === lang)?.nativeLabel ??
    "English"
  );
}

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function toAsciiDigits(input: string): string {
  return input.replace(/[०-९]/g, (digit) =>
    String(digit.charCodeAt(0) - 0x0966)
  );
}

export function toDevanagariDigits(input: string): string {
  return input.replace(/[0-9]/g, (digit) => DEVANAGARI_DIGITS[Number(digit)]);
}

const INS_PREFIX_PATTERN = /^(?:INS|E|आईएनएस|आयएनएस)[\s-]*/i;

export function formatOfficialInsCode(code: string): string {
  const trimmed = code.trim();
  if (!trimmed) return trimmed;
  const ascii = toAsciiDigits(trimmed);
  const body = ascii.replace(INS_PREFIX_PATTERN, "").trim();
  const hasKnownPrefix = INS_PREFIX_PATTERN.test(ascii);
  const startsWithDigit = /^\d/.test(body);
  if (!hasKnownPrefix && !startsWithDigit) return ascii;
  return `INS ${body}`;
}

export function formatLocalizedInsCode(
  code: string,
  language: Language
): string {
  const trimmed = code.trim();
  if (!trimmed) return trimmed;

  const ascii = toAsciiDigits(trimmed);
  const body = ascii.replace(INS_PREFIX_PATTERN, "").trim();
  const hasKnownPrefix = INS_PREFIX_PATTERN.test(ascii);
  const startsWithDigit = /^\d/.test(body);

  if (!hasKnownPrefix && !startsWithDigit) {
    return language === "English" ? ascii : toDevanagariDigits(ascii);
  }

  if (language === "Hindi") {
    return `आईएनएस ${toDevanagariDigits(body)}`;
  }
  if (language === "Marathi") {
    return `आयएनएस ${toDevanagariDigits(body)}`;
  }
  return `INS ${body}`;
}
