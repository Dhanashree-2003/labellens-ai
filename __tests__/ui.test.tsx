import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import LabelLensDashboard from "@/components/LabelLensDashboard";
import type { SessionUser } from "@/lib/auth";
import { UI_TEXT } from "@/lib/i18n";

const SAMPLE_USER: SessionUser = {
  id: "user-123",
  fullName: "Dr. Aarav Sharma",
  email: "aarav@example.com",
};

const SAMPLE_ANALYSIS_RESPONSE = {
  productName: "Choco-Crunch Cream Biscuits",
  cleanlinessScore: 28,
  verdictLabel: "Ultra-Processed / Avoid",
  isFrontOnlyEstimate: false,
  hasNoClaimsOrBackLabel: false,
  hasFrontClaims: true,
  frontClaims: ["Zero Trans Fat"],
  verdict:
    "High in total sugar, saturated fat from palm oil, and refined wheat flour (maida).",
  claimAudit: {
    status: "Misleading",
    translatedClaim: "Zero Trans Fat",
    explanation:
      "While trans fat is 0g, the biscuits rely on refined palm oil and high added sugar.",
  },
  hiddenSugarCount: 1,
  decodedInsCodes: [
    {
      code: "INS 500(ii)",
      plainName: "Sodium Bicarbonate",
      risk: "Low risk raising agent",
    },
    {
      code: "INS 102",
      plainName: "Tartrazine",
      risk: "High caution synthetic dye for children",
    },
  ],
  nutritionHighlights: {
    calories: "495 kcal",
    sugar: "29g",
    sodium: "360mg",
    fat: "21g",
  },
  allergens: ["Wheat (Gluten)", "Milk Solids", "Soy Lecithin"],
  ingredients: [
    {
      name: "Refined Wheat Flour (Maida)",
      rating: "Avoid",
      reason: "Stripped of bran and fibre; spikes blood glucose quickly.",
    },
    {
      name: "Palm Oil",
      rating: "Caution",
      reason: "High in saturated palmitic acid.",
    },
    {
      name: "Oat Bran",
      rating: "Safe",
      reason: "Whole-grain dietary fibre source.",
    },
  ],
  healthierSwaps: [
    {
      name: "Roasted Makhana",
      whyBetter: "Low-calorie whole-food snack without refined sugar.",
    },
    {
      name: "Whole-Wheat Khakhra",
      whyBetter: "Uses whole atta instead of maida.",
    },
    {
      name: "Sprouted Moong Chaat",
      whyBetter: "High natural protein and dietary fibre.",
    },
  ],
  hfssHexagonWarnings: [
    {
      type: "HIGH IN TOTAL SUGAR",
      measuredValue: "29g/100g",
      thresholdValue: "> 22.5g/100g",
      profileTriggered: "FSSAI/ICMR-NIN",
    },
    {
      type: "HIGH IN SATURATED FAT",
      measuredValue: "9.5g/100g",
      thresholdValue: "> 5g/100g",
      profileTriggered: "FSSAI/ICMR-NIN",
    },
  ],
  matchedInsAdditives: [
    {
      code: "102",
      name: "Tartrazine",
      category: "Colour",
      riskTier: "high",
      kidsSafe: false,
      regulatoryNote: "FSSAI synthetic yellow dye; hyperactivity caution.",
      matchedIn: "Colour (INS 102)",
    },
  ],
  directSugarsFound: [
    { ingredient: "Sugar", canonicalType: "Added Sugar", rank: 2, isNested: false },
  ],
  hiddenSugarsFound: [
    {
      ingredient: "Invert Syrup",
      canonicalType: "Invert Sugar / Syrup",
      rank: 3,
      isNested: false,
    },
  ],
  top3Alerts: [
    {
      position: 1,
      ingredient: "Refined Wheat Flour (Maida)",
      flagType: "refined_flour",
      reason: "Ingredient #1 by weight is refined flour (Refined Wheat Flour (Maida))",
    },
  ],
  classifiedIngredients: [
    {
      rank: 1,
      ingredient: "Refined Wheat Flour (Maida)",
      roles: ["Refined Flour"],
      primaryRole: "Refined Flour",
    },
  ],
  ruleAuditTrail: [
    {
      rule: "Minimally Processed Baseline",
      detail: "Starting clinical score for whole / minimally processed foods",
      pointsDelta: 90,
      category: "baseline",
    },
    {
      rule: "HFSS Total Sugar Check",
      detail: "29g/100g vs FSSAI/ICMR-NIN limit <= 22.5g/100g (EXCEEDED)",
      pointsDelta: -22,
      category: "hfss",
    },
  ],
  prolongedUseImpacts: [
    {
      organSystem: "Metabolic & Blood Sugar",
      severity: "High Risk",
      triggeredBy: ["Total Sugar 29g/100g", "Sugar (#2)"],
      shortTermEffect: "Causes a rapid blood glucose surge.",
      longTermImpact: "Promotes insulin resistance over 6-24+ months.",
      safeConsumptionFrequency: "Occasional Treat Only (≤ 1–2x / week)",
    },
  ],
  recommendedConsumptionFrequency: "Occasional Treat Only (≤ 1–2x / week)",
  icmrNinDisclaimer:
    "ICMR-NIN Clinical Note: These projections reflect habitual daily consumption over 6–24+ months.",
  indexedAdditiveCount: 124,
};

function setupBrowserMediaMocks() {
  vi.spyOn(URL, "createObjectURL").mockImplementation(() => "blob:mock-label-url");
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  Element.prototype.scrollIntoView = vi.fn();

  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => {
    return {
      drawImage: vi.fn(),
    } as unknown as CanvasRenderingContext2D;
  });

  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((cb) => {
    cb(new Blob(["jpeg-bytes"], { type: "image/jpeg" }));
  });

  class MockImage {
    width = 800;
    height = 600;
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_value: string) {
      queueMicrotask(() => {
        this.onload?.();
      });
    }
  }
  vi.stubGlobal("Image", MockImage);
}

describe("LabelLensDashboard", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.lang = "en";
    vi.restoreAllMocks();
    setupBrowserMediaMocks();
  });

  it("renders accessible header, hero, profile group, language group, and disabled analyze state", () => {
    render(<LabelLensDashboard initialUser={SAMPLE_USER} />);

    expect(
      screen.getByRole("heading", { level: 1, name: UI_TEXT.English.hero.title })
    ).toBeInTheDocument();
    expect(screen.getByText("Dr. Aarav Sharma")).toBeInTheDocument();

    const profileGroup = screen.getByRole("group", {
      name: UI_TEXT.English.profiles.heading,
    });
    expect(profileGroup).toBeInTheDocument();

    const langGroup = screen.getByRole("group", {
      name: UI_TEXT.English.header.languageLabel,
    });
    expect(langGroup).toBeInTheDocument();

    const claimToggle = screen.getByRole("button", {
      name: UI_TEXT.English.claimInput.toggleButton,
    });
    expect(claimToggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(claimToggle);
    expect(claimToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(UI_TEXT.English.claimInput.frontPhotoLabel)).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: UI_TEXT.English.analyze.idle })
    ).toBeDisabled();
  });

  it("supports multi-select health profile switching and reverting to General", () => {
    render(<LabelLensDashboard initialUser={SAMPLE_USER} />);

    const generalBtn = screen.getByRole("button", { name: "General" });
    const diabeticBtn = screen.getByRole("button", { name: "Diabetic" });
    const lowSodiumBtn = screen.getByRole("button", { name: "Low Sodium" });
    const gymBtn = screen.getByRole("button", { name: "Gym / High Protein" });
    const kidsBtn = screen.getByRole("button", { name: "Kids-Safe" });

    expect(generalBtn).toHaveAttribute("aria-pressed", "true");

    // Selecting Diabetic switches away from General
    fireEvent.click(diabeticBtn);
    expect(generalBtn).toHaveAttribute("aria-pressed", "false");
    expect(diabeticBtn).toHaveAttribute("aria-pressed", "true");

    // Multi-select Low Sodium, Gym, Kids-Safe
    fireEvent.click(lowSodiumBtn);
    fireEvent.click(gymBtn);
    fireEvent.click(kidsBtn);
    expect(lowSodiumBtn).toHaveAttribute("aria-pressed", "true");
    expect(gymBtn).toHaveAttribute("aria-pressed", "true");
    expect(kidsBtn).toHaveAttribute("aria-pressed", "true");

    // Selecting General resets to General only
    fireEvent.click(generalBtn);
    expect(generalBtn).toHaveAttribute("aria-pressed", "true");
    expect(diabeticBtn).toHaveAttribute("aria-pressed", "false");
    expect(lowSodiumBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("toggles between English, Hindi, and Marathi and updates localized UI and document lang", () => {
    render(<LabelLensDashboard initialUser={SAMPLE_USER} />);

    // Switch to Hindi
    const hindiBtn = screen.getByRole("button", { name: "हिंदी" });
    fireEvent.click(hindiBtn);
    expect(hindiBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.lang).toBe("hi");
    expect(
      screen.getByRole("heading", { level: 1, name: UI_TEXT.Hindi.hero.title })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: UI_TEXT.Hindi.profiles.labels.Diabetic })
    ).toBeInTheDocument();

    // Switch to Marathi
    const marathiBtn = screen.getByRole("button", { name: "मराठी" });
    fireEvent.click(marathiBtn);
    expect(marathiBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.lang).toBe("mr");
    expect(
      screen.getByRole("heading", { level: 1, name: UI_TEXT.Marathi.hero.title })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: UI_TEXT.Marathi.profiles.labels["Kids-Safe"] })
    ).toBeInTheDocument();

    // Switch back to English
    const englishBtn = screen.getByRole("button", { name: "English" });
    fireEvent.click(englishBtn);
    expect(englishBtn).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.lang).toBe("en");
  });

  it("shows an accessible error alert when a non-image file is selected", () => {
    render(<LabelLensDashboard initialUser={SAMPLE_USER} />);

    const fileInput = document.querySelector(
      'input[type="file"][accept="image/*"]:not([capture])'
    ) as HTMLInputElement;
    expect(fileInput).not.toBeNull();

    const pdfFile = new File(["%PDF"], "notes.pdf", { type: "application/pdf" });
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    expect(screen.getByRole("alert")).toHaveTextContent(
      UI_TEXT.English.errors.invalidBackImage
    );
  });

  it("uploads a label image, submits scan, and renders full clinical results and ingredient filters", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => SAMPLE_ANALYSIS_RESPONSE,
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<LabelLensDashboard initialUser={SAMPLE_USER} />);

    const fileInput = document.querySelector(
      'input[type="file"][accept="image/*"]:not([capture])'
    ) as HTMLInputElement;
    const validImage = new File(["img-bytes"], "biscuits.jpg", {
      type: "image/jpeg",
    });

    fireEvent.change(fileInput, { target: { files: [validImage] } });

    await waitFor(() => {
      expect(screen.getByText(UI_TEXT.English.uploadZone.readyBadge)).toBeInTheDocument();
    });

    const analyzeButtons = screen.getAllByRole("button", {
      name: UI_TEXT.English.analyze.idle,
    });
    expect(analyzeButtons[0]).toBeEnabled();
    fireEvent.click(analyzeButtons[0]);

    const resultsSection = await screen.findByRole("region", {
      name: UI_TEXT.English.results.sectionAriaLabel,
    });
    expect(resultsSection).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 2, name: "Choco-Crunch Cream Biscuits" })
    ).toBeInTheDocument();
    expect(screen.getByText("28")).toBeInTheDocument();

    // HFSS Red-Hexagon warnings
    const hfssRegion = within(resultsSection).getByRole("region", {
      name: UI_TEXT.English.results.clinicalEngine.hfssStripLabel,
    });
    expect(within(hfssRegion).getByText("HIGH IN TOTAL SUGAR")).toBeInTheDocument();
    expect(within(hfssRegion).getByText("HIGH IN SATURATED FAT")).toBeInTheDocument();

    // Claim Audit, Allergens, INS Codes, Prolonged Use, Swaps
    expect(screen.getByText("Misleading Claim")).toBeInTheDocument();
    expect(screen.getByText("Wheat (Gluten)")).toBeInTheDocument();
    expect(screen.getByText("Milk Solids")).toBeInTheDocument();
    expect(screen.getAllByText("Tartrazine").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("Metabolic & Blood Sugar")).toBeInTheDocument();
    expect(screen.getByText("Roasted Makhana")).toBeInTheDocument();

    // Ingredient filter tabs
    const filterTabs = screen.getByRole("tablist", {
      name: UI_TEXT.English.results.ingredients.filterAriaLabel,
    });
    fireEvent.click(within(filterTabs).getByRole("tab", { name: /Safe/i }));
    expect(screen.getByText("Oat Bran")).toBeInTheDocument();
    expect(
      screen.queryByText("Stripped of bran and fibre; spikes blood glucose quickly.")
    ).not.toBeInTheDocument();
  });

  it("renders front-only / 'Not Listed' fallback states cleanly without runtime errors", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        productName: "Mystery Front Pack",
        cleanlinessScore: null,
        verdictLabel: "Insufficient Label Data",
        isFrontOnlyEstimate: true,
        hasNoClaimsOrBackLabel: true,
        hasFrontClaims: false,
        frontClaims: [],
        verdict: "Upload back label",
        claimAudit: { status: "None", translatedClaim: "", explanation: "" },
        hiddenSugarCount: 0,
        decodedInsCodes: [],
        nutritionHighlights: {
          calories: "Not Listed",
          sugar: "Not Listed",
          sodium: "Not Listed",
          fat: "Not Listed",
        },
        allergens: [],
        ingredients: [],
        healthierSwaps: [],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    render(<LabelLensDashboard initialUser={SAMPLE_USER} />);

    const fileInput = document.querySelector(
      'input[type="file"][accept="image/*"]:not([capture])'
    ) as HTMLInputElement;
    fireEvent.change(fileInput, {
      target: { files: [new File(["img"], "front.jpg", { type: "image/jpeg" })] },
    });

    await waitFor(() => {
      expect(screen.getByText(UI_TEXT.English.uploadZone.readyBadge)).toBeInTheDocument();
    });

    fireEvent.click(
      screen.getAllByRole("button", { name: UI_TEXT.English.analyze.idle })[0]
    );

    expect(
      await screen.findByRole("heading", { level: 2, name: "Mystery Front Pack" })
    ).toBeInTheDocument();
    expect(screen.getAllByText(UI_TEXT.English.results.frontOnly.naScore).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(UI_TEXT.English.results.frontOnly.nutrientNotDetected)
    ).toHaveLength(4);
    expect(
      screen.getByText(UI_TEXT.English.results.allergens.noneFlagged)
    ).toBeInTheDocument();
  });
});
