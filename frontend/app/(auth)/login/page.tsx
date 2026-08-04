"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { fetchAPI, ApiError } from "@/lib/api";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showTOTP, setShowTOTP] = useState(false);
  const [totpCode, setTotpCode] = useState("");
  const [useBackupCode, setUseBackupCode] = useState(false);
  const [showVerifyPrompt, setShowVerifyPrompt] = useState(false);
  const [resending, setResending] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setShowVerifyPrompt(false);

    try {
      const { data, error: authError } = await authClient.signIn.email({
        email,
        password,
        callbackURL: redirectTo,
      });

      if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
        setShowTOTP(true);
        return;
      }

      if (authError) {
        if (authError.code === "TWO_FACTOR_REQUIRED") {
          setShowTOTP(true);
          return;
        }

        if (authError.code === "EMAIL_NOT_VERIFIED") {
          setShowVerifyPrompt(true);
          return;
        }

        if (authError.message?.includes("User not found") || authError.status === 404) {
          // Migrate creates a Better Auth user from existing Mongoose user
          await fetchAPI("/auth/migrate", {
            method: "POST",
            body: JSON.stringify({ email, password }),
          });
          // Auto sign-in after successful migration
          const { error: retryError } = await authClient.signIn.email({
            email,
            password,
            callbackURL: redirectTo,
          });
          if (retryError) {
            throw new Error(retryError.message || "Migration succeeded but sign-in failed. Try again.");
          }
          router.push(redirectTo);
          return;
        }

        throw new Error(authError.message || "Login failed");
      }

      // BA's redirectPlugin (window.location.href) already handles navigation;
      // router.push is a fallback in case the plugin doesn't fire.
      router.push(redirectTo);
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      await fetchAPI("/auth/send-verification-email", {
        method: "POST",
        body: JSON.stringify({ email, callbackURL: "/register?setup=true" }),
      });
    } catch {
      // BA handler sends success even if the email fails to send (security best practice)
    } finally {
      setResending(false);
    }
  };

  const handleTOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const { error: twoFactorError } = useBackupCode
        ? await authClient.twoFactor.verifyBackupCode({
            code: totpCode.trim(),
          })
        : await authClient.twoFactor.verifyTotp({
            code: totpCode.trim(),
          });

      if (twoFactorError) {
        throw new Error(twoFactorError.message || "Invalid code");
      }

      router.push(redirectTo);
    } catch (err: any) {
      setError(err.message || "Invalid code.");
    } finally {
      setIsLoading(false);
    }
  };

  if (showTOTP) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-slate-100 via-white to-white py-12 px-4 sm:px-6 lg:px-8 font-sans relative">
        <div className="max-w-md w-full bg-white/60 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative overflow-hidden animate-[fadeIn_0.4s_ease-out]">
          <div className="text-center mb-8">
            <div className="mx-auto h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
              <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.63.295l-5.425 3.098a1.5 1.5 0 00-.601 1.775l.371 1.112a.75.75 0 01-.227.843l-.893.784a.75.75 0 01-.972.03l-1.088-.82a.75.75 0 01-.182-1.024l.994-1.324a.75.75 0 01.191-.21l4.068-2.906c.357-.255.59-.64.59-1.065v-1.267A6 6 0 0121 9z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">
              Two-Factor Auth
            </h2>
            <p className="mt-2 text-sm text-gray-500 font-medium">
              Enter the code from your authenticator app.
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
          )}

          <form className="space-y-5" onSubmit={handleTOTP}>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                {useBackupCode ? "Backup Code" : "Authentication Code"}
              </label>
              <input
                type="text"
                inputMode={useBackupCode ? "text" : "numeric"}
                autoFocus
                required
                value={totpCode}
                onChange={(e) => {
                  setTotpCode(
                    useBackupCode ? e.target.value.toUpperCase() : e.target.value,
                  );
                  setError("");
                }}
                className={[
                  "block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-extrabold text-center text-2xl placeholder:text-gray-300",
                  useBackupCode ? "tracking-widest" : "tracking-[0.5em]",
                ].join(" ")}
                placeholder={useBackupCode ? "XXXXX-XXXXX" : "000000"}
                maxLength={useBackupCode ? 11 : 6}
              />
              {useBackupCode ? (
                <p className="mt-2 text-xs text-gray-500 font-medium">
                  Lost your authenticator app? Use a one-time backup code. Each
                  code can only be used once.
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={
                isLoading ||
                (useBackupCode
                  ? totpCode.trim().length < 6
                  : totpCode.length !== 6)
              }
              className="w-full flex justify-center py-4 px-4 text-sm font-bold rounded-xl text-white bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-600/20 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
            >
              {isLoading ? "Verifying..." : "Verify"}
            </button>
            <button
              type="button"
              onClick={() => {
                setUseBackupCode((prev) => !prev);
                setTotpCode("");
                setError("");
              }}
              className="w-full text-center text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors"
            >
              {useBackupCode
                ? "Use an authenticator code"
                : "Use a backup code instead"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-slate-100 via-white to-white py-12 px-4 sm:px-6 lg:px-8 font-sans relative">
      <Link
        href="/"
        className="absolute top-8 left-8 flex items-center gap-2 text-sm font-bold text-gray-400 hover:text-gray-900 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back
      </Link>

      <div className="max-w-md w-full bg-white/60 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative overflow-hidden animate-[fadeIn_0.4s_ease-out]">
        <div className="text-center mb-10">
          <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center shadow-xl shadow-gray-900/20 mb-6 transform rotate-3 hover:rotate-0 transition-all duration-300">
            <span className="text-white font-black text-3xl tracking-tighter">D</span>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Welcome back</h2>
          <p className="mt-2 text-sm text-gray-500 font-medium">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-blue-600 hover:text-blue-700 hover:underline transition-all">
              Create an organization
            </Link>
          </p>
        </div>

        {showVerifyPrompt && (
          <div className="mb-6 bg-amber-50 text-amber-800 px-4 py-4 rounded-xl text-sm font-medium border border-amber-200">
            <p className="font-bold mb-1">Email not verified</p>
            <p className="text-amber-700 mb-3">
              A new verification link was sent to <span className="font-semibold">{email}</span>.
              Check your inbox and spam folder.
            </p>
            <button
              type="button"
              onClick={handleResendVerification}
              disabled={resending}
              className="text-sm font-bold text-amber-700 underline hover:text-amber-900 disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend verification email"}
            </button>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
        )}

        <form className="space-y-5" onSubmit={handleLogin}>
          <div>
            <label htmlFor="email" className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Work Email</label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <div className="flex justify-between items-end mb-2">
              <label htmlFor="password" className="block text-xs font-bold text-gray-500 uppercase tracking-widest">Password</label>
              <Link href="/forgot-password" className="text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors">Forgot password?</Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                className="block w-full pl-4 pr-12 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/10 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-slate-100 via-white to-white py-12 px-4 sm:px-6 lg:px-8 font-sans">
          <div className="animate-pulse w-8 h-8 rounded-full bg-gray-200"></div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
