"use client";

import { useState, Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { fetchAPI } from "@/lib/api";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSetupMode = searchParams.get("setup") === "true";

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState("");
  const [orgName, setOrgName] = useState("");

  // Restore org name from sign-up so user doesn't have to re-type it.
  // Also fetch user email from session (fresh page load after email verification redirect).
  useEffect(() => {
    if (isSetupMode) {
      const saved = localStorage.getItem("pendingOrgName");
      if (saved) {
        setOrgName(saved);
        localStorage.removeItem("pendingOrgName");
      }
      if (!verifiedEmail) {
        fetchAPI("/auth/me")
          .then((data) => {
            if (data.user?.email) setVerifiedEmail(data.user.email);
          })
          .catch(() => {});
      }
    }
  }, [isSetupMode]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    organizationName: "",
    password: "",
  });

  const getMissingRequirements = (pass: string) => {
    const missing = [];
    if (pass.length < 8) missing.push("8+ characters");
    if (!/[A-Z]/.test(pass)) missing.push("an uppercase letter");
    if (!/[a-z]/.test(pass)) missing.push("a lowercase letter");
    if (!/\d/.test(pass)) missing.push("a number");
    if (!/[@$!%*?&#]/.test(pass)) missing.push("a special character (@$!%*?&#)");
    return missing;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setError("");
    if (name === "password") setPasswordError("");
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const missingReqs = getMissingRequirements(formData.password);
    if (missingReqs.length > 0) {
      setPasswordError(`Password needs: ${missingReqs.join(", ")}.`);
      return;
    }

    setIsLoading(true);
    setError("");
    setPasswordError("");

    try {
      // Save org name before sign-up so setup page can reuse it after verification
      if (formData.organizationName) {
        localStorage.setItem("pendingOrgName", formData.organizationName);
      }

      const { data, error: signUpError } = await authClient.signUp.email({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        callbackURL: `${window.location.origin}/register?setup=true`,
      });

      if (signUpError) {
        throw new Error(signUpError.message || "Registration failed");
      }

      // requireEmailVerification is on — token is always null, no session created
      setVerifiedEmail(formData.email);
      setShowVerification(true);
    } catch (err: any) {
      setError(err.message || "Registration failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSetupOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const setupRes = await fetchAPI("/organization/setup", {
        method: "POST",
          body: JSON.stringify({
            name: orgName.trim() || "My Workspace",
          }),
      });
      if (setupRes.status === "has_org" && setupRes.organization) {
        const params = new URLSearchParams({
          orgId: setupRes.organization.id,
          orgName: setupRes.organization.name,
        });
        router.push(`/reclaim?${params}`);
        return;
      }
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create workspace.");
    } finally {
      setIsLoading(false);
    }
  };

  // Verification required screen — shown after sign-up with requireEmailVerification
  if (showVerification) {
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

        <div className="max-w-md w-full bg-white/60 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative overflow-hidden animate-[fadeIn_0.4s_ease-out] text-center">
          <div className="mx-auto h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
            <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 9v.906a2.25 2.25 0 01-1.183 1.981l-6.478 3.488M2.25 9v.906a2.25 2.25 0 001.183 1.981l6.478 3.488m8.839 2.51l-4.66-2.51m0 0l-1.023-.55a2.25 2.25 0 00-2.134 0l-1.022.55m0 0l-4.661 2.51m16.5 1.615a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V8.844a2.25 2.25 0 011.183-1.981l7.5-4.039a2.25 2.25 0 012.134 0l7.5 4.039a2.25 2.25 0 011.183 1.98V19.5z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
            Check your email
          </h2>
          <p className="text-gray-500 font-medium mb-6 leading-relaxed">
            We sent a verification link to{" "}
            <span className="font-bold text-gray-800">{verifiedEmail}</span>.
            Click the link to verify your account, then you&apos;ll set up your workspace.
          </p>
          <p className="text-sm text-gray-400 font-medium">
            Didn&apos;t get the email? Check your spam folder.
          </p>
        </div>
      </div>
    );
  }

  // Setup mode — user has verified their email (via redirectToAfterVerification) and needs to create an org
  if (isSetupMode) {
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
            <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center shadow-xl shadow-gray-900/20 mb-6 transform -rotate-3 hover:rotate-0 transition-all duration-300">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            </div>
            <h2 className="text-3xl font-black text-gray-900 tracking-tight">Set up your workspace</h2>
            <p className="mt-2 text-sm text-gray-500 font-medium">
              Signed in as <span className="font-semibold">{verifiedEmail}</span>. Name your workspace to get started.
            </p>
          </div>

          {error && (
            <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
          )}

          <form className="space-y-5" onSubmit={handleSetupOrg}>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Workspace Name</label>
              <input
                name="orgName" type="text" required value={orgName} onChange={(e) => { setOrgName(e.target.value); setError(""); }}
                className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
                placeholder="Acme Corp"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/10 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
              >
                {isLoading ? "Creating workspace..." : "Create Workspace"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // Normal registration form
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
          <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center shadow-xl shadow-gray-900/20 mb-6 transform -rotate-3 hover:rotate-0 transition-all duration-300">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">Claim your space</h2>
          <p className="mt-2 text-sm text-gray-500 font-medium">
            Already part of the team?{" "}
            <Link href="/login" className="text-blue-600 hover:text-blue-700 hover:underline transition-all">Sign in</Link>
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
        )}

        <form className="space-y-5" onSubmit={handleRegister}>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Full Name</label>
              <input
                name="name" type="text" required value={formData.name} onChange={handleChange}
                className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
                placeholder="John Doe"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Company</label>
              <input
                name="organizationName" type="text" required value={formData.organizationName} onChange={handleChange}
                className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
                placeholder="Acme Corp"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Work Email</label>
            <input
              name="email" type="email" required value={formData.email} onChange={handleChange}
              className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
              placeholder="you@company.com"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Password</label>
            <div className="relative">
              <input
                name="password" type={showPassword ? "text" : "password"} required value={formData.password} onChange={handleChange}
                className={`block w-full pl-4 pr-12 py-3.5 bg-gray-50/50 border text-gray-900 rounded-xl focus:ring-4 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400 ${passwordError ? "border-red-300 focus:border-red-500 focus:ring-red-500/20" : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10"}`}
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
            {passwordError ? (
              <div className="mt-2 text-xs font-semibold text-red-500 animate-[fadeIn_0.2s_ease-in-out]">{passwordError}</div>
            ) : (
              <p className="mt-2 text-xs text-gray-500 font-medium">Must include 8+ chars, uppercase, lowercase, numbers, and special chars (@$!%*?&#).</p>
            )}
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex justify-center py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/10 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
            >
              {isLoading ? "Creating workspace..." : "Create Workspace"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
