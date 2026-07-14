"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { fetchAPI } from "@/lib/api";
import { navigation } from "@/lib/nav-config";
import { useUser } from "@/components/dashboard/UserContext";
import { classNames as cn } from "@/lib/utils";

const STORAGE_KEY = "devbase.sidebar.collapsed";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useUser();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const menuRef = useRef<HTMLDivElement>(null);

  // Persist collapsed preference.
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
    } catch {
      // ignore
    }
  }, [collapsed]);

  // Close popover on outside click.
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await fetchAPI("/auth/logout", { method: "POST" });
    } catch {
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  const width = collapsed ? "w-[72px]" : "w-[280px]";

  return (
    <aside
      className={cn(
        "hidden md:flex shrink-0 flex-col bg-[#09090b] border-r border-white/5 text-zinc-300 transition-[width] duration-300 ease-out shadow-[4px_0_24px_rgba(0,0,0,0.2)] z-20",
        width,
      )}
      aria-label="Primary navigation"
    >
      {/* Brand + collapse toggle */}
      <div className="flex items-center h-20 px-4">
        <Link
          href="/dashboard"
          className={cn(
            "flex items-center gap-3 min-w-0",
            collapsed ? "justify-center w-full" : "flex-1",
          )}
          title={collapsed ? "DevBase" : undefined}
        >
          <div className="w-9 h-9 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center font-black text-lg shrink-0">
            D
          </div>
          {!collapsed && (
            <span className="text-lg font-black tracking-tight text-white truncate">
              DevBase
            </span>
          )}
        </Link>
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            aria-label="Collapse sidebar"
            className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/5 transition-colors shrink-0"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
              />
            </svg>
          </button>
        )}
      </div>

      {/* Collapsed expand button */}
      {collapsed && (
        <button
          onClick={() => setCollapsed(false)}
          aria-label="Expand sidebar"
          className="mx-auto mt-1 mb-2 h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-white hover:bg-white/5 transition-colors"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 5l7 7-7 7M5 5l7 7-7 7"
            />
          </svg>
        </button>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              title={collapsed ? item.name : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-xl transition-all duration-200 ease-out font-semibold text-sm",
                collapsed ? "justify-center h-11 w-11 mx-auto" : "px-3.5 py-2.5",
                isActive
                  ? "bg-white/10 text-white"
                  : "text-zinc-400 hover:text-white hover:bg-white/5",
              )}
            >
              <span
                className={cn(
                  "transition-colors",
                  isActive ? "text-white" : "text-zinc-500 group-hover:text-zinc-300",
                )}
              >
                {item.icon}
              </span>
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User popover */}
      <div className="p-3" ref={menuRef}>
        <div className="relative">
          {isMenuOpen && (
            <div className="absolute bottom-[calc(100%+10px)] left-0 right-0 bg-[#18181b]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-pop overflow-hidden animate-[fadeIn_0.15s_ease-out] z-50">
              <div className="p-2">
                <Link
                  href="/settings"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
                >
                  <svg
                    className="w-4 h-4 text-zinc-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                    />
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                  Account Settings
                </Link>
                <div className="h-px bg-white/5 my-1 mx-2" />
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 w-full px-3 py-2.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-xl transition-colors"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Sign Out
                </button>
              </div>
            </div>
          )}

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={cn(
              "w-full flex items-center rounded-2xl hover:bg-white/5 transition-all duration-200 border border-transparent hover:border-white/5 group",
              collapsed ? "h-11 w-11 mx-auto justify-center" : "gap-3 p-2.5",
            )}
            aria-haspopup="menu"
            aria-expanded={isMenuOpen}
          >
            <div className="shrink-0 h-9 w-9 rounded-full bg-zinc-800 text-white flex items-center justify-center font-bold uppercase border border-white/10">
              {user?.name ? user.name[0] : "?"}
            </div>
            {!collapsed && (
              <>
                <div className="flex flex-col items-start overflow-hidden flex-1 min-w-0">
                  <span className="text-sm font-bold text-white truncate w-full text-left">
                    {user?.name ?? "—"}
                  </span>
                  <span className="text-xs font-medium text-zinc-500 truncate w-full text-left group-hover:text-zinc-400 transition-colors">
                    {user?.email ?? "—"}
                  </span>
                </div>
                <svg
                  className={cn(
                    "w-4 h-4 text-zinc-500 shrink-0 transition-transform duration-200",
                    isMenuOpen ? "rotate-180 text-white" : "group-hover:text-white",
                  )}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M5 15l7-7 7 7"
                  />
                </svg>
              </>
            )}
          </button>
        </div>
      </div>
    </aside>
  );
}
