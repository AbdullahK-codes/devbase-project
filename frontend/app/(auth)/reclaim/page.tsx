"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { fetchAPI } from "@/lib/api";
import Link from "next/link";

function ReclaimContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orgId = searchParams.get("orgId");
  const orgName = searchParams.get("orgName");
  const action = searchParams.get("action");
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [newOrgName, setNewOrgName] = useState("");

  const handleRejoin = async () => {
    setIsLoading("rejoin");
    setError("");
    try {
      await fetchAPI("/organization/rejoin", { method: "POST" });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to rejoin workspace.");
      setIsLoading(null);
    }
  };

  const handleCreateWorkspace = async () => {
    setIsLoading("create");
    setError("");
    try {
      await fetchAPI("/organization/setup", {
        method: "POST",
        body: JSON.stringify({ name: newOrgName || "My Workspace", skipHasOrgCheck: true }),
      });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create workspace.");
      setIsLoading(null);
    }
  };

  if (action === "create") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-slate-100 via-white to-white py-12 px-4 sm:px-6 lg:px-8 font-sans relative">
        <div className="max-w-md w-full bg-white/60 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative overflow-hidden animate-[fadeIn_0.4s_ease-out] text-center">
          <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-gray-900 to-gray-800 rounded-2xl flex items-center justify-center shadow-xl shadow-gray-900/20 mb-6">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>

          <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
            Create your workspace
          </h2>
          <p className="text-gray-500 font-medium mb-8">
            You've left your previous organization. Set up your own workspace to get started.
          </p>

          <div className="space-y-4">
            <div className="text-left">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">
                Workspace name
              </label>
              <input
                type="text"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder="My Team"
                className="block w-full px-4 py-3.5 bg-gray-50/50 border border-gray-200 text-gray-900 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 focus:bg-white transition-all outline-none sm:text-sm font-medium placeholder:text-gray-400"
              />
            </div>

            {error && (
              <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
            )}

            <button
              onClick={handleCreateWorkspace}
              disabled={isLoading !== null || !newOrgName.trim()}
              className="w-full py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/10 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
            >
              {isLoading === "create" ? "Creating..." : "Create workspace"}
            </button>

            <Link
              href="/login"
              className="block w-full py-4 px-4 text-sm font-bold rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 text-center transition-all"
            >
              Sign out
            </Link>
          </div>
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

      <div className="max-w-md w-full bg-white/60 backdrop-blur-2xl p-10 rounded-[2rem] shadow-[0_8px_40px_rgb(0,0,0,0.04)] border border-white relative overflow-hidden animate-[fadeIn_0.4s_ease-out] text-center">
        <div className="mx-auto h-16 w-16 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-xl shadow-blue-600/20 mb-6">
          <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">
          Welcome back
        </h2>
        <p className="text-gray-500 font-medium mb-2">
          An account with your email was previously part of
        </p>
        <p className="text-lg font-bold text-gray-900 mb-8">
          {orgName || "a workspace"}
        </p>

        {error && (
          <div className="mb-6 bg-red-50 text-red-700 px-4 py-3 rounded-xl text-sm font-medium border border-red-100">{error}</div>
        )}

        <div className="space-y-3">
          <button
            onClick={handleRejoin}
            disabled={isLoading !== null}
            className="w-full py-4 px-4 text-sm font-bold rounded-xl text-white bg-gray-900 hover:bg-gray-800 focus:ring-4 focus:ring-gray-900/10 disabled:opacity-50 transition-all shadow-md active:scale-[0.98]"
          >
            {isLoading === "rejoin" ? "Rejoining..." : `Rejoin ${orgName || "workspace"}`}
          </button>

          <Link
            href="/reclaim?action=create"
            className="block w-full py-4 px-4 text-sm font-bold rounded-xl text-gray-700 bg-gray-100 hover:bg-gray-200 text-center transition-all"
          >
            Create a new workspace
          </Link>
        </div>

        <p className="mt-6 text-xs text-gray-400 font-medium">
          Your previous resources (articles, messages, etc.) will remain in the old workspace.
        </p>
      </div>
    </div>
  );
}

export default function ReclaimPage() {
  return (
    <Suspense>
      <ReclaimContent />
    </Suspense>
  );
}
