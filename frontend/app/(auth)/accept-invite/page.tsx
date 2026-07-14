// src/app/(auth)/accept-invite/page.tsx
"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchAPI } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import Link from "next/link";

function AcceptInviteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [checkLoading, setCheckLoading] = useState(true);
  const [checkError, setCheckError] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteOrgName, setInviteOrgName] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    password: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);

  const [orgConflict, setOrgConflict] = useState<{
    currentOrg: { id: string; name: string } | null;
    newOrg: { id: string; name: string } | null;
    token: string;
  } | null>(null);
  const [isTransferring, setIsTransferring] = useState(false);

  useEffect(() => {
    if (!token) {
      setCheckLoading(false);
      return;
    }
    (async () => {
      try {
        const check = await fetchAPI("/organization/invite/check", {
          method: "POST",
          body: JSON.stringify({ token }),
        });
        setInviteEmail(check.email);
        setInviteOrgName(check.organizationName);
        setIsRegistered(check.registered);

        // Check for existing session
        let session = false;
        try {
          const me = await fetchAPI("/auth/me");
          session = !!me.user;
          setHasSession(true);
        } catch {
          // No session
        }

        if (check.registered && session) {
          // Already registered AND logged in — auto-accept
          setIsLoading(true);
          try {
            const acceptRes = await fetchAPI("/organization/invite/accept-existing", {
              method: "POST",
              body: JSON.stringify({ token }),
            });
            if (acceptRes.status === "has_org") {
              setOrgConflict({
                currentOrg: acceptRes.currentOrg,
                newOrg: acceptRes.newOrg,
                token: acceptRes.token,
              });
            } else {
              setAccepted(true);
            }
          } catch (err: any) {
            setError(err.message || "Failed to accept invitation.");
          } finally {
            setIsLoading(false);
          }
        }
      } catch (err: any) {
        setCheckError(err.message || "Invalid or expired invitation.");
      } finally {
        setCheckLoading(false);
      }
    })();
  }, [token]);

  const getMissingRequirements = (pass: string) => {
    const missing = [];
    if (pass.length < 8) missing.push("8+ characters");
    if (!/[A-Z]/.test(pass)) missing.push("an uppercase letter");
    if (!/[a-z]/.test(pass)) missing.push("a lowercase letter");
    if (!/\d/.test(pass)) missing.push("a number");
    if (!/[@$!%*?&#]/.test(pass))
      missing.push("a special character (@$!%*?&#)");
    return missing;
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFormData({ ...formData, password: value });
    setPasswordError("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPasswordError("");

    if (!token) {
      setError("Invalid or missing invitation token.");
      return;
    }

    const missingReqs = getMissingRequirements(formData.password);
    if (missingReqs.length > 0) {
      setPasswordError(`Password needs: ${missingReqs.join(", ")}.`);
      return;
    }

    if (formData.password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetchAPI("/organization/invite/accept", {
        method: "POST",
        body: JSON.stringify({
          token,
          name: formData.name,
          password: formData.password,
        }),
      });

      if (res.status === "has_org") {
        setOrgConflict({
          currentOrg: res.currentOrg,
          newOrg: res.newOrg,
          token: res.token,
        });
        return;
      }

      setAccepted(true);
    } catch (err: any) {
      setError(
        err.message ||
          "Failed to accept invitation. The link may have expired.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!orgConflict) return;
    setIsTransferring(true);
    setError("");
    try {
      await fetchAPI("/organization/invite/transfer", {
        method: "POST",
        body: JSON.stringify({ token: orgConflict.token }),
      });
      setOrgConflict(null);
      setAccepted(true);
    } catch (err: any) {
      setError(err.message || "Failed to switch workspaces. Please try again.");
      setIsTransferring(false);
    }
  };

  if (orgConflict) {
    return (
      <div className="text-center animate-[fadeIn_0.4s_ease-out]">
        <div className="mx-auto h-16 w-16 bg-amber-50 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          Already in a workspace
        </h2>
        <p className="text-sm text-gray-500 font-medium mb-2">
          Your email is currently part of
        </p>
        <p className="text-lg font-bold text-gray-900 mb-6">
          {orgConflict.currentOrg?.name || "another workspace"}
        </p>
        <p className="text-sm text-gray-500 font-medium mb-8">
          Do you want to leave and join{" "}
          <span className="font-semibold text-gray-900">
            {orgConflict.newOrg?.name || "the new workspace"}
          </span>
          ?
        </p>
        {error && (
          <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
        )}
        <button
          onClick={handleTransfer}
          disabled={isTransferring}
          className="w-full py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
        >
          {isTransferring ? "Switching..." : `Switch to ${orgConflict.newOrg?.name || "new workspace"}`}
        </button>
        <Link
          href="/login"
          className="mt-3 inline-block w-full py-4 px-4 text-sm font-bold rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all"
        >
          Cancel
        </Link>
        <p className="mt-6 text-xs text-gray-400 font-medium">
          Your resources (articles, messages, etc.) will remain in the old workspace.
        </p>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="text-center animate-[fadeIn_0.4s_ease-out]">
        <div className="mx-auto h-16 w-16 bg-green-50 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Invitation Accepted!</h2>
        <p className="mt-3 text-sm text-gray-500 font-medium max-w-xs mx-auto">
          You've joined {inviteOrgName}.
        </p>
        <Link href="/dashboard" className="mt-8 inline-block w-full py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 transition-all shadow-md">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  if (checkLoading) {
    return (
      <div className="text-center animate-[fadeIn_0.4s_ease-out]">
        <div className="mx-auto h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-gray-400 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Checking invitation...</h2>
        <p className="mt-3 text-sm text-gray-500 font-medium max-w-xs mx-auto">
          One moment please.
        </p>
      </div>
    );
  }

  if (checkError || !token) {
    return (
      <div className="text-center animate-[fadeIn_0.4s_ease-out]">
        <div className="mx-auto h-16 w-16 bg-red-50 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">Invalid Link</h2>
        <p className="mt-3 text-sm text-gray-500 font-medium max-w-xs mx-auto">
          {checkError || "We couldn't find an invitation token in this URL."}
        </p>
        <Link href="/login" className="mt-8 inline-block text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">&larr; Go to Login</Link>
      </div>
    );
  }

  // Email is already registered but user is NOT logged in — prompt sign-in
  if (isRegistered && !hasSession) {
    const loginUrl = `/login?redirect=${encodeURIComponent(`/accept-invite?token=${token}`)}`;
    return (
      <div className="text-center animate-[fadeIn_0.4s_ease-out]">
        <div className="mx-auto h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-6">
          <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          You already have an account
        </h2>
        <p className="text-sm text-gray-500 font-medium mb-6">
          The email on this invitation (<span className="font-semibold text-gray-700">{inviteEmail}</span>) is already registered with DevBase. Please sign in to accept the invitation to <span className="font-semibold text-gray-700">{inviteOrgName}</span>.
        </p>
        {error && (
          <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
        )}
        <Link
          href={loginUrl}
          className="inline-block w-full py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 transition-all shadow-md"
        >
          Sign In
        </Link>
        <Link
          href="/login"
          className="mt-3 inline-block w-full py-4 px-4 text-sm font-bold rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all"
        >
          Use a different account
        </Link>
      </div>
    );
  }

  // Not registered — show name/password form
  return (
    <div className="animate-[fadeIn_0.4s_ease-out] w-full">
      <div className="text-center mb-10">
        <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center shadow-xl shadow-gray-900/20 mb-6 transform rotate-3 hover:rotate-0 transition-all duration-300">
          <span className="text-white font-black text-3xl tracking-tighter">
            D
          </span>
        </div>
        <h2 className="text-3xl font-black text-gray-900 tracking-tight">
          Accept Invitation
        </h2>
        <p className="mt-2 text-sm text-gray-500 font-medium">
          You've been invited to <span className="font-semibold text-gray-700">{inviteOrgName}</span>. Set up your profile to join.
        </p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100 text-center">
          {error}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
            Full Name
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => {
              setFormData({ ...formData, name: e.target.value });
              setError("");
            }}
            className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
            placeholder="Jane Doe"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
            Create Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={formData.password}
              onChange={handlePasswordChange}
              className={`block w-full pl-4 pr-12 py-3.5 bg-gray-50/50 border text-gray-900 rounded-xl focus:ring-4 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400 ${passwordError ? "border-red-300 focus:border-red-500 focus:ring-red-500/20" : "border-gray-200 focus:border-blue-500 focus:ring-blue-500/10"}`}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors focus:outline-none"
            >
              {showPassword ? (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
              )}
            </button>
          </div>
          {passwordError ? (
            <div className="mt-2 text-xs font-semibold text-red-500 animate-[fadeIn_0.2s_ease-in-out]">
              {passwordError}
            </div>
          ) : (
            <p className="mt-2 text-xs text-gray-500 font-medium">
              Must include 8+ chars, uppercase, lowercase, numbers, and special
              chars (@$!%*?&#).
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
            Confirm Password
          </label>
          <input
            type={showPassword ? "text" : "password"}
            required
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setError("");
              setPasswordError("");
            }}
            className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
            placeholder="••••••••"
          />
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={
              isLoading ||
              !formData.name ||
              !formData.password ||
              !confirmPassword
            }
            className="w-full flex justify-center py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/10 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
          >
            {isLoading ? "Setting up account..." : "Join Workspace"}
          </button>
        </div>
      </form>
    </div>
  );
}

// Next.js 13+ requires useSearchParams to be wrapped in a Suspense boundary
export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-slate-100 via-white to-white py-12 px-4 sm:px-6 lg:px-8 font-sans relative">
      <div className="max-w-md w-full bg-white/60 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative overflow-hidden flex justify-center">
        <Suspense
          fallback={
            <div className="animate-pulse w-8 h-8 rounded-full bg-gray-200"></div>
          }
        >
          <AcceptInviteForm />
        </Suspense>
      </div>
    </div>
  );
}
