import fs from "node:fs/promises";
import { NextRequest } from "next/server";
import {
  ACCOUNT_COOKIE_NAME,
  getUsersFilePath,
  SESSION_COOKIE_NAME,
  signAccountToken,
  signSessionToken,
} from "@/lib/auth";

const { generateContentMock, googleGenAIConstructorMock } = vi.hoisted(() => {
  const generateContent = vi.fn();
  const ctor = vi.fn().mockImplementation(function MockGoogleGenAI() {
    return {
      models: {
        generateContent,
      },
    };
  });
  return {
    generateContentMock: generateContent,
    googleGenAIConstructorMock: ctor,
  };
});

vi.mock("@google/genai", () => ({
  GoogleGenAI: googleGenAIConstructorMock,
  Type: {
    OBJECT: "OBJECT",
    STRING: "STRING",
    INTEGER: "INTEGER",
    NUMBER: "NUMBER",
    ARRAY: "ARRAY",
    BOOLEAN: "BOOLEAN",
  },
}));

// Prevent auth tests from reading or writing the workspace's real data/users.json
vi.mock("node:fs/promises", () => ({
  default: {
    readFile: vi.fn().mockRejectedValue(Object.assign(new Error("ENOENT"), { code: "ENOENT" })),
    writeFile: vi.fn().mockResolvedValue(undefined),
    mkdir: vi.fn().mockResolvedValue(undefined),
  },
  readFile: vi.fn().mockRejectedValue(Object.assign(new Error("ENOENT"), { code: "ENOENT" })),
  writeFile: vi.fn().mockResolvedValue(undefined),
  mkdir: vi.fn().mockResolvedValue(undefined),
}));

import { POST as analyzePost } from "@/app/api/analyze/route";
import { POST as translatePost } from "@/app/api/translate/route";
import { POST as registerPost } from "@/app/api/auth/register/route";
import { POST as loginPost } from "@/app/api/auth/login/route";
import { GET as meGet } from "@/app/api/auth/me/route";
import { POST as logoutPost } from "@/app/api/auth/logout/route";

function createValidJpegFile(name = "back-label.jpg"): File {
  const bytes = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01,
  ]);
  return new File([bytes], name, { type: "image/jpeg" });
}

function createFakePdfFile(name = "invalid.jpg"): File {
  const bytes = new Uint8Array([
    0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a, 0x00, 0x00, 0x00,
  ]);
  return new File([bytes], name, { type: "image/jpeg" });
}

function createAuthHeaders(userId = "user-1"): Headers {
  const token = signSessionToken({
    id: userId,
    fullName: "Test Clinician",
    email: `${userId}@example.com`,
  });
  return new Headers({
    cookie: `${SESSION_COOKIE_NAME}=${token}`,
  });
}

function createMultipartRequest(
  url: string,
  formData: FormData,
  userId?: string
): NextRequest {
  const headers = userId ? createAuthHeaders(userId) : new Headers();
  return {
    headers,
    cookies: {
      get: (name: string) => {
        if (name !== SESSION_COOKIE_NAME || !userId) return undefined;
        return {
          name,
          value: signSessionToken({
            id: userId,
            fullName: "Test Clinician",
            email: `${userId}@example.com`,
          }),
        };
      },
    },
    formData: async () => formData,
  } as unknown as NextRequest;
}

function createJsonRequest(
  url: string,
  body: unknown,
  options?: { userId?: string; cookies?: Record<string, string>; ip?: string }
): NextRequest {
  const headers = new Headers({ "content-type": "application/json" });
  if (options?.ip) {
    headers.set("x-forwarded-for", options.ip);
  }
  const cookieJar: Record<string, string> = { ...(options?.cookies ?? {}) };
  if (options?.userId) {
    cookieJar[SESSION_COOKIE_NAME] = signSessionToken({
      id: options.userId,
      fullName: "Test Clinician",
      email: `${options.userId}@example.com`,
    });
  }
  return new NextRequest(url, {
    method: "POST",
    headers: {
      ...Object.fromEntries(headers.entries()),
      ...(Object.keys(cookieJar).length > 0
        ? {
            cookie: Object.entries(cookieJar)
              .map(([k, v]) => `${k}=${v}`)
              .join("; "),
          }
        : {}),
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("POST /api/analyze", () => {
  beforeEach(() => {
    generateContentMock.mockReset();
    vi.useRealTimers();
  });

  it("returns 401 when no valid session cookie is provided", async () => {
    const formData = new FormData();
    formData.append("image", createValidJpegFile());
    const res = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", formData)
    );
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.error).toContain("Authentication required");
  });

  it("returns 400 when image is missing or invalid (localized for Hindi)", async () => {
    const missingForm = new FormData();
    missingForm.append("language", "Hindi");
    const missingRes = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", missingForm, "analyze-400-1")
    );
    expect(missingRes.status).toBe(400);
    const missingData = await missingRes.json();
    expect(missingData.error).toBe("पैकेट के पीछे के लेबल की इमेज आवश्यक है");

    const spoofedForm = new FormData();
    spoofedForm.append("image", createFakePdfFile());
    const spoofedRes = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", spoofedForm, "analyze-400-2")
    );
    expect(spoofedRes.status).toBe(400);
    const spoofedData = await spoofedRes.json();
    expect(spoofedData.error).toContain("Invalid image content detected");

    const badFrontForm = new FormData();
    badFrontForm.append("image", createValidJpegFile());
    badFrontForm.append("frontImage", createFakePdfFile("front.jpg"));
    const badFrontRes = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", badFrontForm, "analyze-400-3")
    );
    expect(badFrontRes.status).toBe(400);
  });

  it("analyzes a valid back-label image and computes deterministic clinical rules", async () => {
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        productName: "Choco Crunch Biscuits",
        cleanlinessScore: 99, // overridden by deterministic engine
        verdict: "Contains maida, added sugar, and palm oil.",
        claimAudit: {
          status: "Misleading",
          translatedClaim: "0% Trans Fat",
          explanation: "Contains refined palm oil and high sugar.",
        },
        hiddenSugarCount: 0, // overridden by deterministic engine
        decodedInsCodes: [{ code: "INS 500(ii)", plainName: "Baking Soda", risk: "Low" }],
        nutritionHighlights: {
          calories: "490 kcal",
          sugar: "28g",
          sodium: "340mg",
          fat: "21g",
        },
        rawNutritionPer100g: {
          calories: 490,
          total_sugar_g: 28,
          added_sugar_g: 24,
          saturated_fat_g: 9,
          sodium_mg: 340,
          trans_fat_g: 0,
          protein_g: 6,
          fiber_g: 2,
        },
        rawIngredients: [
          "Refined Wheat Flour (Maida)",
          "Sugar",
          "Palm Oil",
          "Liquid Glucose",
          "Raising Agent (INS 500(ii))",
        ],
        frontClaims: ["0% Trans Fat"],
        hasFrontClaims: true,
        allergens: ["Wheat (Gluten)"],
        ingredients: [
          { name: "Refined Wheat Flour (Maida)", rating: "Avoid", reason: "Refined flour" },
        ],
        healthierSwaps: [
          { name: "Roasted Makhana", whyBetter: "Whole-food snack" },
        ],
      }),
    });

    const formData = new FormData();
    formData.append("image", createValidJpegFile());
    formData.append("frontImage", createValidJpegFile("front.jpg"));
    formData.append("persona", "Diabetic, General");
    formData.append("language", "English");

    const res = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", formData, "analyze-ok-1")
    );
    expect(res.status).toBe(200);
    const data = await res.json();

    // Deterministic engine overrides AI score & counts
    expect(data.cleanlinessScore).toBeLessThan(40);
    expect(data.hiddenSugarCount).toBe(1);
    expect(data.hfssHexagonWarnings.length).toBeGreaterThanOrEqual(2);
    expect(data.matchedInsAdditives).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: "500" })])
    );
    expect(data.allergens).toEqual(["Wheat (Gluten)"]);
  });

  it("handles deterministic fallback when rawIngredients and rawNutritionPer100g fields are absent or front-only", async () => {
    // Case A: rawIngredients omitted, rawNutritionPer100g has "Not Listed" strings
    generateContentMock.mockResolvedValueOnce({
      text: `\`\`\`json
      {
        "productName": "Plain Rolled Oats",
        "cleanlinessScore": 50,
        "verdict": "Clean oats",
        "claimAudit": { "status": "None", "translatedClaim": "", "explanation": "No claims" },
        "hiddenSugarCount": 0,
        "decodedInsCodes": [],
        "nutritionHighlights": {
          "calories": "Not Listed",
          "sugar": "Not Listed",
          "sodium": "Not Listed",
          "fat": "Not Listed"
        },
        "rawNutritionPer100g": {
          "calories": "Not Listed",
          "total_sugar_g": null,
          "sodium_mg": "N/A"
        },
        "frontClaims": [],
        "hasFrontClaims": false,
        "allergens": [],
        "ingredients": [{ "name": "100% Whole Rolled Oats", "rating": "Safe", "reason": "Whole grain" }],
        "healthierSwaps": []
      }
      \`\`\``,
    });

    const formA = new FormData();
    formA.append("image", createValidJpegFile());
    const resA = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", formA, "analyze-fallback-1")
    );
    expect(resA.status).toBe(200);
    const dataA = await resA.json();
    expect(dataA.isFrontOnlyEstimate).toBe(false);
    expect(dataA.cleanlinessScore).toBe(90);
    expect(dataA.classifiedIngredients).toHaveLength(1);
    expect(dataA.classifiedIngredients[0].ingredient).toBe("100% Whole Rolled Oats");

    // Case B: Front-only image (empty rawIngredients & all-null nutrition) strips hallucinated back-label fields
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        productName: "Front Pack Snack",
        cleanlinessScore: 80,
        verdict: "Estimated",
        claimAudit: {
          status: "Unverified",
          translatedClaim: "100% Atta",
          explanation: "Front only",
        },
        hiddenSugarCount: 2,
        decodedInsCodes: [{ code: "INS 211", plainName: "Hallucinated", risk: "Moderate" }],
        nutritionHighlights: { calories: "400", sugar: "10g", sodium: "200mg", fat: "5g" },
        rawNutritionPer100g: {
          calories: null,
          total_sugar_g: null,
          added_sugar_g: null,
          saturated_fat_g: null,
          sodium_mg: null,
          trans_fat_g: null,
          protein_g: null,
          fiber_g: null,
        },
        rawIngredients: [],
        frontClaims: ["100% Atta"],
        hasFrontClaims: true,
        allergens: ["Soy"],
        ingredients: [{ name: "Atta", rating: "Safe", reason: "Hallucinated" }],
        healthierSwaps: [],
      }),
    });

    const formB = new FormData();
    formB.append("image", createValidJpegFile());
    formB.append("language", "Marathi");
    const resB = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", formB, "analyze-fallback-2")
    );
    expect(resB.status).toBe(200);
    const dataB = await resB.json();
    expect(dataB.isFrontOnlyEstimate).toBe(true);
    expect(dataB.cleanlinessScore).toBeNull();
    expect(dataB.ingredients).toEqual([]);
    expect(dataB.decodedInsCodes).toEqual([]);
    expect(dataB.allergens).toEqual([]);
    expect(dataB.nutritionHighlights).toEqual({
      calories: "Not Listed",
      sugar: "Not Listed",
      sodium: "Not Listed",
      fat: "Not Listed",
    });
    expect(dataB.frontOnlyMessage).toContain("पॅकेटच्या मागील");
  });

  it("returns 500 when Gemini API key is missing / SDK throws, 429 on quota exhaustion, and 503 after retries", async () => {
    // Missing API key / SDK failure -> 500
    generateContentMock.mockRejectedValueOnce(new Error("API key must be set"));
    const f1 = new FormData();
    f1.append("image", createValidJpegFile());
    const res500 = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", f1, "analyze-err-500")
    );
    expect(res500.status).toBe(500);
    expect((await res500.json()).error).toContain("API key must be set");

    // 429 rate limit
    generateContentMock.mockRejectedValueOnce({
      status: 429,
      message: "RESOURCE_EXHAUSTED. Please retry in 15s.",
    });
    const f2 = new FormData();
    f2.append("image", createValidJpegFile());
    const res429 = await analyzePost(
      createMultipartRequest("http://localhost/api/analyze", f2, "analyze-err-429")
    );
    expect(res429.status).toBe(429);
    expect(res429.headers.get("Retry-After")).toBe("15");
    expect((await res429.json()).code).toBe("RATE_LIMITED");

    // 503 UNAVAILABLE after retries using fake timers
    generateContentMock.mockClear();
    vi.useFakeTimers();
    generateContentMock.mockRejectedValue({
      status: 503,
      message: "UNAVAILABLE: high demand",
    });
    const f3 = new FormData();
    f3.append("image", createValidJpegFile());
    const pending503 = analyzePost(
      createMultipartRequest("http://localhost/api/analyze", f3, "analyze-err-503")
    );
    await vi.advanceTimersByTimeAsync(10_000);
    const res503 = await pending503;
    expect(res503.status).toBe(503);
    expect((await res503.json()).code).toBe("UNAVAILABLE");
    expect(generateContentMock).toHaveBeenCalledTimes(4); // initial + 3 retries
  });
});

describe("POST /api/translate", () => {
  beforeEach(() => {
    generateContentMock.mockReset();
  });

  it("returns 401 when unauthenticated", async () => {
    const res = await translatePost(
      createJsonRequest("http://localhost/api/translate", {
        text: "100% Atta",
        targetLanguage: "Hindi",
      })
    );
    expect(res.status).toBe(401);
  });

  it("returns empty translatedText when input text is blank without calling Gemini", async () => {
    const res = await translatePost(
      createJsonRequest(
        "http://localhost/api/translate",
        { text: "   ", targetLanguage: "Hindi" },
        { userId: "tr-empty" }
      )
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ translatedText: "" });
    expect(generateContentMock).not.toHaveBeenCalled();
  });

  it("translates claim text and strips wrapping quotes", async () => {
    generateContentMock.mockResolvedValueOnce({
      text: '“100% आटा”',
    });

    const res = await translatePost(
      createJsonRequest(
        "http://localhost/api/translate",
        { text: "100% Atta", targetLanguage: "Hindi" },
        { userId: "tr-ok" }
      )
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ translatedText: "100% आटा" });
  });

  it("returns 400 on malformed JSON, 500 on missing API key, and 429 on Gemini quota limit", async () => {
    const badJsonRes = await translatePost(
      createJsonRequest("http://localhost/api/translate", "{not-json", {
        userId: "tr-badjson",
      })
    );
    expect(badJsonRes.status).toBe(400);

    generateContentMock.mockRejectedValueOnce(new Error("Missing GEMINI_API_KEY"));
    const errRes = await translatePost(
      createJsonRequest(
        "http://localhost/api/translate",
        { text: "High Protein", targetLanguage: "Marathi" },
        { userId: "tr-err" }
      )
    );
    expect(errRes.status).toBe(500);

    generateContentMock.mockRejectedValueOnce({
      status: 429,
      message: "RESOURCE_EXHAUSTED retry in 20s",
    });
    const rlRes = await translatePost(
      createJsonRequest(
        "http://localhost/api/translate",
        { text: "High Protein", targetLanguage: "English" },
        { userId: "tr-rl" }
      )
    );
    expect(rlRes.status).toBe(429);
    expect(rlRes.headers.get("Retry-After")).toBe("20");
  });
});

describe("Auth API routes (/api/auth/register, /login, /me, /logout)", () => {
  const originalVercel = process.env.VERCEL;

  beforeEach(() => {
    process.env.VERCEL = "1";
  });

  afterAll(() => {
    process.env.VERCEL = originalVercel;
  });

  it("uses /tmp/users.json and auto-creates it on ENOENT when VERCEL === '1'", async () => {
    process.env.VERCEL = "1";
    expect(getUsersFilePath()).toBe("/tmp/users.json");

    const writeSpy = vi.mocked(fs.writeFile);
    writeSpy.mockClear();

    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    const regRes = await registerPost(
      createJsonRequest(
        "http://localhost/api/auth/register",
        {
          fullName: "Vercel Test User",
          email: `vercel.${Date.now()}@example.com`,
          password: "Password123",
        },
        { ip }
      )
    );
    expect(regRes.status).toBe(201);
    expect(writeSpy).toHaveBeenCalledWith(
      "/tmp/users.json",
      "[]\n",
      expect.objectContaining({ encoding: "utf8", flag: "wx" })
    );
    expect(writeSpy).toHaveBeenCalledWith(
      "/tmp/users.json",
      expect.stringContaining("Vercel Test User"),
      "utf8"
    );

    delete process.env.VERCEL;
    expect(getUsersFilePath()).toMatch(/data[\\/]users\.json$/);
  });

  it("registers a new user, rejects duplicates/invalid input, logs in, reads /me, and logs out", async () => {
    const ip = `198.51.100.${Math.floor(Math.random() * 200) + 1}`;
    const email = `doctor.${Date.now()}@example.com`;

    // Invalid register payload -> 400
    const badReg = await registerPost(
      createJsonRequest(
        "http://localhost/api/auth/register",
        { fullName: "A", email: "bad", password: "short" },
        { ip }
      )
    );
    expect(badReg.status).toBe(400);

    // Valid registration -> 201
    const regRes = await registerPost(
      createJsonRequest(
        "http://localhost/api/auth/register",
        { fullName: "Dr. Meera Rao", email, password: "Password123" },
        { ip }
      )
    );
    expect(regRes.status).toBe(201);
    const regJson = await regRes.json();
    expect(regJson.user.email).toBe(email);
    const accountCookie = regRes.cookies.get(ACCOUNT_COOKIE_NAME)?.value;
    expect(accountCookie).toBeTruthy();

    // Duplicate registration -> 409
    const dupReg = await registerPost(
      createJsonRequest(
        "http://localhost/api/auth/register",
        { fullName: "Dr. Meera Rao", email, password: "Password123" },
        { ip }
      )
    );
    expect(dupReg.status).toBe(409);

    // Login missing fields -> 400
    const missingLogin = await loginPost(
      createJsonRequest("http://localhost/api/auth/login", { email: "", password: "" }, { ip })
    );
    expect(missingLogin.status).toBe(400);

    // Login wrong password -> 401
    const badLogin = await loginPost(
      createJsonRequest(
        "http://localhost/api/auth/login",
        { email, password: "WrongPassword1" },
        { ip }
      )
    );
    expect(badLogin.status).toBe(401);

    // Login success -> 200 + session cookie
    const okLogin = await loginPost(
      createJsonRequest(
        "http://localhost/api/auth/login",
        { email, password: "Password123" },
        { ip }
      )
    );
    expect(okLogin.status).toBe(200);
    const sessionCookie = okLogin.cookies.get(SESSION_COOKIE_NAME)?.value;
    expect(sessionCookie).toBeTruthy();

    // GET /api/auth/me unauthenticated -> 401
    const unauthMe = await meGet(new NextRequest("http://localhost/api/auth/me"));
    expect(unauthMe.status).toBe(401);

    // GET /api/auth/me authenticated -> 200
    const authMe = await meGet(
      new NextRequest("http://localhost/api/auth/me", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${sessionCookie}` },
      })
    );
    expect(authMe.status).toBe(200);
    expect((await authMe.json()).user.email).toBe(email);

    // Login via signed account cookie fallback (simulating cold serverless memory)
    const fallbackEmail = `fallback.${Date.now()}@example.com`;
    const accountToken = signAccountToken({
      id: "fallback-id",
      fullName: "Fallback User",
      email: fallbackEmail,
      passwordHash: (await import("@/lib/auth")).hashPassword("Secret999"),
      authProvider: "local",
      createdAt: new Date().toISOString(),
    });
    const cookieLogin = await loginPost(
      createJsonRequest(
        "http://localhost/api/auth/login",
        { email: fallbackEmail, password: "Secret999" },
        { ip, cookies: { [ACCOUNT_COOKIE_NAME]: accountToken } }
      )
    );
    expect(cookieLogin.status).toBe(200);

    // POST /api/auth/logout -> clears session cookie
    const logoutRes = await logoutPost(
      new NextRequest("http://localhost/api/auth/logout", { method: "POST" })
    );
    expect(logoutRes.status).toBe(200);
    expect(await logoutRes.json()).toEqual({ ok: true });
    expect(logoutRes.cookies.get(SESSION_COOKIE_NAME)?.value).toBe("");
    expect(logoutRes.headers.get("Cache-Control")).toContain("no-store");
  });
});
