"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { fetchAPI, ApiError } from "@/lib/api";

export interface SessionUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: "ADMIN" | "TEAM_LEAD" | "DEVELOPER" | string;
  organizationId: string | null;
  organizationName?: string | null;
  emailVerified?: boolean;
  twoFactorEnabled?: boolean;
}

interface UserContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  /** True when the fetch failed (used to trigger redirect to /login). */
  error: Error | null;
  /** 401 when the session is expired/invalid, null otherwise. */
  errorStatus: number | null;
  /** Force a re-fetch (e.g. after settings change). */
  refresh: () => Promise<void>;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const loadUser = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      setErrorStatus(null);
      const data = await fetchAPI("/auth/me");
      setUser(data.user as SessionUser);
    } catch (err) {
      const e = err instanceof Error ? err : new Error("Failed to load user");
      setError(e);
      setUser(null);
      if (err instanceof ApiError && err.status === 401) {
        setErrorStatus(401);
        fetchAPI("/auth/logout", { method: "POST" }).catch(() => {});
      } else {
        setErrorStatus(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();

    // Re-fetch when the settings page updates the profile.
    const onProfileUpdated = () => loadUser();
    window.addEventListener("profileUpdated", onProfileUpdated);

    // Poll to detect stale org (e.g. admin deleted org while user is active).
    const interval = setInterval(() => {
      fetchAPI("/auth/me")
        .then((data) => {
          const fresh = data.user as SessionUser;
          setUser((prev) => {
            if (!prev) return fresh;
            if (prev.organizationId !== fresh.organizationId) return fresh;
            return prev;
          });
        })
        .catch(() => {});
    }, 30_000);

    return () => {
      window.removeEventListener("profileUpdated", onProfileUpdated);
      clearInterval(interval);
    };
  }, [loadUser]);

  return (
    <UserContext.Provider
      value={{ user, isLoading, error, errorStatus, refresh: loadUser }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) {
    throw new Error("useUser must be used within a <UserProvider>");
  }
  return ctx;
}
