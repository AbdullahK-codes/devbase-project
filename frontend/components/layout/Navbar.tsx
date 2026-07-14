"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fetchAPI } from "@/lib/api";
import { useUser } from "@/components/dashboard/UserContext";
import { classNames as cn } from "@/lib/utils";
import NotificationBell from "@/components/notifications/NotificationBell";
import { MobileSidebarSheet } from "@/components/dashboard/MobileSidebarSheet";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { user } = useUser();

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetchAPI("/auth/logout", { method: "POST" });
    } catch {
      // Cookie will be cleared server-side regardless
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-zinc-200/80">
        <div className="flex items-center justify-between h-14 px-4 sm:px-6 lg:px-8">
          {/* Left: mobile hamburger */}
          <button
            onClick={() => setMobileNavOpen(true)}
            className="md:hidden -ml-2 h-10 w-10 rounded-lg flex items-center justify-center text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            aria-label="Open navigation"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>

          {/* Spacer on desktop so the right cluster stays right-aligned */}
          <div className="hidden md:block" />

          {/* Right cluster */}
          <div className="flex items-center gap-3 sm:gap-4">
            <NotificationBell />

            <div
              ref={dropdownRef}
              className="relative border-l border-zinc-200 pl-3 sm:pl-4"
            >
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 group"
                aria-haspopup="menu"
                aria-expanded={isOpen}
              >
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-bold text-zinc-900 leading-none">
                    {user?.name ?? "—"}
                  </span>
                  <span className="text-xs text-zinc-500 mt-1">
                    {user?.organizationName ?? "—"}
                  </span>
                </div>
                <div className="h-9 w-9 rounded-xl bg-zinc-900 text-white flex items-center justify-center font-bold shadow-sm uppercase">
                  {user?.name ? user.name[0] : "?"}
                </div>
              </button>

              {isOpen && (
                <div
                  className={cn(
                    "absolute right-0 mt-3 w-48 bg-white rounded-xl shadow-pop border border-zinc-100 py-1 animate-[fadeIn_0.15s_ease-out] overflow-hidden z-50",
                  )}
                  role="menu"
                >
                  <Link
                    href="/settings"
                    className="block px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 transition-colors"
                    onClick={() => setIsOpen(false)}
                    role="menuitem"
                  >
                    Settings
                  </Link>
                  <div className="border-t border-zinc-100 my-1" />
                  <button
                    onClick={handleSignOut}
                    className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    role="menuitem"
                  >
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <MobileSidebarSheet
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
    </>
  );
}
