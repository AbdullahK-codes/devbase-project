"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ChatPanelLazy from "@/components/chat/ChatPanelLazy";
import { UserProvider, useUser } from "@/components/dashboard/UserContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <UserProvider>
      <DashboardShell>{children}</DashboardShell>
    </UserProvider>
  );
}

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, isLoading, error, errorStatus } = useUser();
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep pages scrolled to top when navigating via sidebar links. The content
  // scrolls in an inner div (not the window), so Next's scroll restoration
  // doesn't apply; otherwise switching pages keeps the old scroll offset.
  useEffect(() => {
    scrollRef.current?.scrollTo(0, 0);
  }, [pathname]);

  // Auth gate: only redirect to /login on 401 (session expired).
  useEffect(() => {
    if (!isLoading && errorStatus === 401) {
      window.location.href = "/login";
    }
  }, [isLoading, errorStatus]);

  // No org gate: redirect to workspace setup (new users, removed users)
  useEffect(() => {
    if (!isLoading && user && !user.organizationId) {
      window.location.href = "/register?setup=true";
    }
  }, [isLoading, user]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <div className="h-8 w-8 rounded-full border-2 border-zinc-200 border-t-zinc-900 animate-spin" />
      </div>
    );
  }

  // 401 — session expired, redirect triggered by useEffect, show nothing
  if (errorStatus === 401) {
    return null;
  }

  // Non-auth error (backend down, 500, etc.) — show inline error
  if (error && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 p-8">
        <div className="max-w-md text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-zinc-900 mb-2">Unable to load dashboard</h2>
          <p className="text-sm text-zinc-500 mb-4">{error.message || "The server may be unavailable. Please try again."}</p>
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center px-4 py-2 text-sm font-semibold rounded-xl text-white bg-zinc-900 hover:bg-zinc-800 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // No org — redirect triggered by useEffect, show nothing
  if (user && !user.organizationId) {
    return null;
  }

  return (
    <div className="flex h-screen bg-zinc-50 overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col w-full min-w-0">
        <Navbar />
        <div ref={scrollRef} className="flex-1 overflow-x-hidden overflow-y-auto flex flex-col">
          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
          <Footer />
        </div>
      </div>
      <ChatPanelLazy />
    </div>
  );
}
