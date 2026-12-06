# LabelLens AI

Clinical food label and front-of-pack claim auditor built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, and **Tailwind CSS v4**. LabelLens AI combines multimodal label OCR (`@google/genai`) with a deterministic **FSSAI & ICMR-NIN** clinical scoring engine supporting **English**, **Hindi (हिंदी)**, and **Marathi (मराठी)**.

## Architecture Overview

- **`app/`** — App Router pages, layouts, and API route handlers:
  - `app/page.tsx` — Server-side session gate (`Suspense` + `cookies()`) rendering `LabelLensDashboard` or redirecting to `/login`.
  - `app/login/page.tsx` — Client authentication flow (`Sign In` & `Create Account`).
  - `app/api/analyze/route.ts` — Multipart label analysis endpoint (`POST`): validates uploads, extracts nutrition/ingredients/claims via Gemini, runs deterministic FSSAI rules, and localizes prolonged-use projections.
  - `app/api/translate/route.ts` — Claim translation endpoint (`POST`).
  - `app/api/auth/{login,register,logout,me}/route.ts` — Signed HTTP-only cookie authentication endpoints.
- **`components/`** — Modular client UI components:
  - `LabelLensDashboard.tsx` — Main scanner dock, health profile selector, image compression, and audit feed.
  - `LanguageSelectorBar.tsx`, `NutritionTelemetryStrip.tsx`, `ClinicalEngineCard.tsx`, `ProlongedUseCard.tsx`, `HealthierSwapsCard.tsx` — Self-contained UI cards.
- **`lib/`** — Shared domain logic, types, and security utilities:
  - `lib/types.ts` — Centralized strict TypeScript interfaces and union types.
  - `lib/constants.ts` — Scoring thresholds, rate-limit windows, upload limits, regex patterns, and static localized prolonged-use strings.
  - `lib/insAdditives.ts` — Curated 124-entry FSSAI INS food additive registry.
  - `lib/fssaiClinicalEngine.ts` — Deterministic HFSS Red-Hexagon checks, top-3 ingredient alerts, INS additive matching, and organ-system impact predictor.
  - `lib/i18n.ts` & `lib/prolongedUseI18n.ts` — Full UI and clinical output localization (`English`, `Hindi`, `Marathi`).
  - `lib/auth.ts`, `lib/rate-limit.ts`, `lib/upload-security.ts`, `lib/gemini-errors.ts` — Scrypt password hashing, HMAC session cookies, sliding-window rate limiting, magic-byte image validation, and Gemini error parsing.
- **`proxy.ts`** — Request boundary enforcing same-origin checks, security headers (CSP, `X-Frame-Options`, `nosniff`), and session redirects.

## Environment Setup

1. Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

2. Populate the variables defined in `.env.example`:
   - `GEMINI_API_KEY` — Google Gemini API key for multimodal food label OCR and claim translation.
   - `AUTH_SECRET` — Strong random HMAC secret for signing session and fallback account cookies.

3. Install dependencies:

   ```bash
   npm install
   ```

## Scripts

- **Development server (Turbopack):**

  ```bash
  npm run dev
  ```

- **TypeScript type-check:**

  ```bash
  npx tsc --noEmit
  ```

- **ESLint:**

  ```bash
  npm run lint
  ```

- **Unit, API, and UI test suite (Vitest + React Testing Library):**

  ```bash
  npm test
  ```

- **Test coverage report (V8):**

  ```bash
  npm run test:coverage
  ```

- **Production build:**

  ```bash
  npm run build
  ```
