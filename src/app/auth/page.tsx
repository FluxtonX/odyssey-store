"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GlassNavbar from "@/components/layout/GlassNavbar";
import GlassFooter from "@/components/layout/GlassFooter";
import { useCartStore } from "@/store/useCartStore";
import { Mail, Lock, User, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Eye, EyeOff, ExternalLink } from "lucide-react";
import { getMainAppUrl } from "@/lib/authUrl";
import { signInWithGoogleOnStore } from "@/lib/firebase";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5001";

function cleanRedirectUrl(raw: string | null): string {
  if (!raw || typeof raw !== "string") return "/checkout";
  let trimmed = raw.trim();

  // If there are multiple chained URLs (e.g. http://localhost:3000http://...), pick the last one
  const urlMatches = trimmed.match(/https?:\/\/[^\s"'<>]+/g);
  if (urlMatches && urlMatches.length > 0) {
    trimmed = urlMatches[urlMatches.length - 1];
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    return parsed.toString();
  } catch (_) {
    return "/checkout";
  }
}

function AuthFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get("redirect");
  const redirectTarget = cleanRedirectUrl(rawRedirect);

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const { syncWithBackend } = useCartStore();

  const handleAuthSuccess = (token: string, user: any) => {
    localStorage.setItem("spoken_odyssey_token", token);
    localStorage.setItem("spokenOdysseyToken", token);
    localStorage.setItem("authToken", token);
    localStorage.setItem("token", token);

    if (user) {
      localStorage.setItem("spoken_odyssey_user", JSON.stringify(user));
      localStorage.setItem("user", JSON.stringify(user));
    }

    syncWithBackend();
    window.dispatchEvent(new Event("spoken_auth_changed"));

    setSuccessMsg("Signed in successfully! Redirecting...");
    setTimeout(() => {
      if (redirectTarget.startsWith("http://") || redirectTarget.startsWith("https://")) {
        try {
          window.location.href = redirectTarget;
          return;
        } catch (e) {
          console.warn("Redirect error:", e);
        }
      }
      router.push(redirectTarget.startsWith("/") ? redirectTarget : `/${redirectTarget}`);
    }, 600);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsLoading(true);

    try {
      const endpoint = mode === "login" ? `${BACKEND_URL}/api/auth/login` : `${BACKEND_URL}/api/auth/register`;
      const payload = mode === "login"
        ? { email: email.trim(), password }
        : { displayName: name.trim(), email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || (mode === "login" ? "Invalid email or password" : "Registration failed"));
      }

      handleAuthSuccess(data.token, data.data || data.user);
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsGoogleLoading(true);

    try {
      const result = await signInWithGoogleOnStore();
      handleAuthSuccess(result.token, result.user);
    } catch (err: any) {
      console.error("Google Auth error:", err);
      setErrorMsg(err.message || "Google sign-in was cancelled or failed. Please try again.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const buildExternalWebUrl = () => {
    let cleanTarget = redirectTarget;
    if (typeof window !== "undefined") {
      if (!cleanTarget.startsWith("http://") && !cleanTarget.startsWith("https://")) {
        cleanTarget = `${window.location.origin}${cleanTarget.startsWith("/") ? "" : "/"}${cleanTarget}`;
      }
    }
    return `${getMainAppUrl()}/auth?redirect=${encodeURIComponent(cleanTarget)}`;
  };

  return (
    <main className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 max-w-md mx-auto">
      {/* Brand Header */}
      <div className="text-center space-y-2 mb-8">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
          Spoken Odyssey Account
        </span>
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">
          {mode === "login" ? "Sign In to Continue" : "Create Odyssey Account"}
        </h1>
        <p className="text-xs text-gray-500 font-normal">
          {mode === "login"
            ? "Sign in with your Spoken Odyssey credentials to access your cart and complete order."
            : "Join Spoken Odyssey to track orders, manage Smart Glasses, and preserve memories."}
        </p>
      </div>

      {/* Auth Card */}
      <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-xs space-y-6">
        {/* Tab Selector */}
        <div className="flex p-1 bg-gray-100 rounded-2xl">
          <button
            type="button"
            onClick={() => { setMode("login"); setErrorMsg(null); }}
            className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all ${
              mode === "login" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode("signup"); setErrorMsg(null); }}
            className={`flex-1 py-2 text-center text-xs font-bold rounded-xl transition-all ${
              mode === "signup" ? "bg-white text-gray-900 shadow-xs" : "text-gray-500 hover:text-gray-900"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Status Alerts */}
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-2 text-xs font-semibold text-red-700">
            <AlertCircle size={16} className="shrink-0 text-red-500" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Google Sign-In Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || isLoading}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-2xl bg-white hover:bg-gray-50 border border-gray-300 transition-all text-xs font-bold text-gray-800 shadow-xs disabled:opacity-60 cursor-pointer"
        >
          {isGoogleLoading ? (
            <span className="w-4 h-4 border-2 border-gray-400 border-t-gray-800 rounded-full animate-spin" />
          ) : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-gray-200" />
          <span className="absolute bg-white px-3 text-[11px] font-semibold text-gray-400">or with email</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-[#F8F9FB] border border-gray-300 rounded-xl text-xs text-gray-900 focus:border-[#2563EB] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="glass-button-primary w-full py-3.5 rounded-2xl font-semibold text-xs uppercase flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shadow-md shadow-[#2563EB]/20 mt-2"
          >
            {isLoading ? (
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <span>{mode === "login" ? "Sign In & Continue" : "Create Account"}</span>
                <ArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-gray-200" />
          <span className="absolute bg-white px-3 text-[11px] font-semibold text-gray-400">or</span>
        </div>

        {/* External Spoken Odyssey SSO Link */}
        <a
          href={buildExternalWebUrl()}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-semibold text-gray-700 transition"
        >
          <span>Sign In on Spoken Odyssey Web Platform</span>
          <ExternalLink size={13} className="text-gray-400" />
        </a>

        <div className="flex items-center justify-center gap-2 text-[11px] text-gray-500 pt-2 border-t border-gray-100">
          <ShieldCheck size={13} className="text-[#10B981]" />
          <span>Unified Spoken Odyssey Account Authentication</span>
        </div>
      </div>
    </main>
  );
}

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-white text-gray-900 relative">
      <GlassNavbar />
      <Suspense
        fallback={
          <main className="pt-32 pb-24 px-4 max-w-md mx-auto text-center">
            <div className="w-12 h-12 rounded-2xl bg-gray-100 animate-pulse mx-auto mb-4" />
            <div className="h-8 bg-gray-100 rounded-2xl animate-pulse max-w-xs mx-auto" />
          </main>
        }
      >
        <AuthFormContent />
      </Suspense>
      <GlassFooter />
    </div>
  );
}
