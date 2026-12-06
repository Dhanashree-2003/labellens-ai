"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  FlaskConical,
  Languages,
  Loader2,
  Lock,
  Mail,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

type AuthTab = "login" | "register";

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<AuthTab>("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const validateClientForm = (): string | null => {
    const trimmedEmail = email.trim().toLowerCase();
    if (activeTab === "register" && fullName.trim().length < 2) {
      return "Full name must be at least 2 characters long.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      return "Please enter a valid email address.";
    }
    if (activeTab === "register") {
      if (password.length < 8) {
        return "Password must be at least 8 characters long.";
      }
      if (!/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
        return "Password must contain at least 1 letter and 1 number.";
      }
    } else if (!password) {
      return "Please enter your password.";
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validationError = validateClientForm();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint =
        activeTab === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        activeTab === "register"
          ? { fullName: fullName.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data: { error?: unknown } | null = null;
      try {
        data = (await res.json()) as { error?: unknown };
      } catch {
        data = null;
      }

      if (!res.ok) {
        setErrorMsg(
          typeof data?.error === "string"
            ? data.error
            : activeTab === "register"
              ? "Registration failed. Please check your details."
              : "Invalid email or password"
        );
        return;
      }

      if (activeTab === "register") {
        setFullName("");
        setPassword("");
        setShowPassword(false);
        setActiveTab("login");
        setSuccessMsg(
          "Account created successfully! Please sign in with your email and password."
        );
        return;
      }

      // Full reload ensures the fresh session cookie is sent without stale router cache
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/";
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden ambient-mesh-bg text-slate-900 font-sans">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 clinical-dot-grid"
      />

      {/* Subtle Animated Ambient Glow Orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-emerald-200/35 blur-3xl animate-mesh-drift"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 h-80 w-80 rounded-full bg-cyan-200/35 blur-3xl animate-mesh-drift"
        style={{ animationDelay: "3s" }}
      />

      {/* Floating Glass Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-teal-700 text-white ring-1 ring-inset ring-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_6px_16px_-4px_rgba(16,185,129,0.4)]">
              <ScanLine className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <span className="font-display block truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                LabelLens{" "}
                <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                  AI
                </span>
              </span>
              <p className="hidden text-xs text-slate-500 sm:block">
                Clinical Food Label &amp; Claim Auditor
              </p>
            </div>
          </div>

          <span className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-emerald-200/90 bg-emerald-50/90 px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.06em] text-emerald-800 shadow-xs whitespace-nowrap">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            FSSAI &amp; ICMR-NIN
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 items-center justify-center overflow-x-hidden px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid w-full items-stretch gap-8 lg:grid-cols-2 lg:gap-10">
          {/* Left Deep Emerald-Slate Showcase Card (Desktop) */}
          <section className="relative hidden overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-teal-950 p-8 text-white shadow-[0_24px_60px_-15px_rgba(6,78,59,0.45)] ring-1 ring-white/10 lg:flex lg:flex-col lg:justify-between xl:p-10 animate-stagger-in">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl"
            />

            <div className="relative z-10 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-emerald-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
                <span>Deterministic Clinical Engine</span>
              </div>

              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-white xl:text-4xl">
                Clinical Truth Behind Every{" "}
                <span className="bg-gradient-to-r from-emerald-300 via-teal-200 to-cyan-300 bg-clip-text text-transparent">
                  Food Label.
                </span>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-slate-300 xl:text-base">
                Audit front-of-pack nutrition claims against back-label facts,
                hidden sugars, and regulated Indian additives—personalized for
                your health profile.
              </p>
            </div>

            {/* Luminous Glass Feature Tiles */}
            <div className="relative z-10 mt-8 space-y-3.5">
              <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15 animate-stagger-in delay-75">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-sm">
                  <FlaskConical className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight text-white">
                    124 FSSAI INS Additives
                  </p>
                  <p className="text-xs text-slate-300">
                    Instant decoding of stabilizers, artificial colors, and
                    kids-safe risk tiers.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15 animate-stagger-in delay-150">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400 to-amber-400 text-slate-950 shadow-sm">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight text-white">
                    HFSS Red-Hexagon Alerts
                  </p>
                  <p className="text-xs text-slate-300">
                    Automatic threshold checks for Total Sugar, Sodium,
                    Saturated Fat &amp; Trans Fat.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15 animate-stagger-in delay-225">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-400 text-slate-950 shadow-sm">
                  <Languages className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold tracking-tight text-white">
                    English &bull; हिंदी &bull; मराठी
                  </p>
                  <p className="text-xs text-slate-300">
                    Full localized ingredient breakdowns, organ impacts, and
                    healthier swaps.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Right Auth Column (Centered Glass Card on Mobile & Desktop) */}
          <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center animate-stagger-in delay-75">
            {/* Compact Mobile Header & Feature Pills */}
            <div className="mb-4 rounded-2xl border border-emerald-200/80 bg-white/85 px-4 py-3 text-center shadow-xs backdrop-blur-md">
              <div className="mb-1.5 flex justify-center lg:hidden">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm animate-float">
                  <ShieldCheck className="h-5 w-5" />
                </div>
              </div>
              <p className="text-sm font-semibold text-emerald-950">
                Sign in to audit food labels against FSSAI &amp; ICMR-NIN
                clinical standards
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 lg:hidden">
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 ring-1 ring-emerald-200/80">
                  124 FSSAI INS Additives
                </span>
                <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200/80">
                  HFSS Alerts
                </span>
                <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-800 ring-1 ring-sky-200/80">
                  English &bull; हिंदी &bull; मराठी
                </span>
              </div>
            </div>

            {/* Layered White/Glass Auth Card */}
            <div className="clinical-card rounded-3xl p-5 sm:p-7">
              {/* Animated Tab Switcher */}
              <div
                className="relative mb-6 grid grid-cols-2 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1"
                role="tablist"
                aria-label="Authentication mode"
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm ring-1 ring-emerald-100 transition-transform duration-300 ease-out ${
                    activeTab === "register"
                      ? "translate-x-full"
                      : "translate-x-0"
                  }`}
                />
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "login"}
                  onClick={() => switchTab("login")}
                  className={`relative z-10 min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                    activeTab === "login"
                      ? "text-emerald-700"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "register"}
                  onClick={() => switchTab("register")}
                  className={`relative z-10 min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                    activeTab === "register"
                      ? "text-emerald-700"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {activeTab === "register" && (
                  <div className="animate-stagger-in">
                    <label
                      htmlFor="auth-fullname"
                      className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600"
                    >
                      Full Name
                    </label>
                    <div className="relative">
                      <User
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                        aria-hidden="true"
                      />
                      <input
                        id="auth-fullname"
                        type="text"
                        autoComplete="name"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dr. Aarav Sharma"
                        className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white/85 py-2.5 pl-9 pr-3 text-base text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600"
                  >
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white/85 py-2.5 pl-9 pr-3 text-base text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock
                      className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                      aria-hidden="true"
                    />
                    <input
                      id="auth-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        activeTab === "register"
                          ? "new-password"
                          : "current-password"
                      }
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        activeTab === "register"
                          ? "Min 8 chars, 1 letter & 1 number"
                          : "Enter your password"
                      }
                      className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white/85 py-2.5 pl-9 pr-11 text-base text-slate-900 placeholder:text-slate-400 transition-all duration-200 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-1.5 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {activeTab === "register" && (
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Minimum 8 characters with at least 1 letter and 1 number.
                    </p>
                  )}
                </div>

                {successMsg && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 text-xs font-medium text-emerald-900 animate-stagger-in"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{successMsg}</span>
                  </div>
                )}

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800 animate-stagger-in"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-600 px-4 py-3 text-base font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] animate-pulse-glow animate-shimmer-cta disabled:cursor-not-allowed disabled:bg-slate-300 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none sm:text-sm"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {activeTab === "register"
                        ? "Creating Account..."
                        : "Signing In..."}
                    </>
                  ) : activeTab === "register" ? (
                    "Create Account"
                  ) : (
                    "Sign In"
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
