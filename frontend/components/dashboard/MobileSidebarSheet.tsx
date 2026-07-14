"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navigation } from "@/lib/nav-config";
import { useUser } from "./UserContext";

interface MobileSidebarSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Slide-in left drawer for mobile navigation.
 * Mirrors the desktop Sidebar's content but is full-width on small
 * screens. Trap focus inside while open; ESC and backdrop close.
 */
export function MobileSidebarSheet({ open, onClose }: MobileSidebarSheetProps) {
  const pathname = usePathname();
  const { user } = useUser();
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  // Close on route change
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // ESC + focus management
  useEffect(() => {
    if (!open) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);

    // Move focus to the close button on open
    const t = window.setTimeout(() => closeButtonRef.current?.focus(), 50);

    // Lock body scroll
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Navigation"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        className="absolute inset-y-0 left-0 w-[280px] bg-[#09090b] text-zinc-300 flex flex-col shadow-[4px_0_24px_rgba(0,0,0,0.4)] animate-[fadeIn_0.2s_ease-out]"
      >
        <div className="flex items-center justify-between px-5 h-20 border-b border-white/5">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
            onClick={onClose}
          >
            <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center font-black text-lg">
              D
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              DevBase
            </span>
          </Link>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close navigation"
            className="h-9 w-9 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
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
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1">
          {navigation.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={[
                  "flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold transition-all",
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-zinc-400 hover:text-white hover:bg-white/5",
                ].join(" ")}
              >
                <span className={isActive ? "text-white" : "text-zinc-500"}>
                  {item.icon}
                </span>
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="h-9 w-9 rounded-full bg-zinc-800 text-white flex items-center justify-center font-bold uppercase text-sm border border-white/10">
              {user?.name ? user.name[0] : "?"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white truncate">
                {user?.name ?? "—"}
              </p>
              <p className="text-xs text-zinc-500 truncate">{user?.email ?? "—"}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
