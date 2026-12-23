"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { parseAuthMePreferences } from "@/lib/user-preferences-client";
import type { UserPreferences } from "@/lib/user-preferences";

export interface CurrentUser {
  id: string;
  username: string;
  isAdmin: boolean;
  mustChangePassword?: boolean;
}

interface AuthMeResult {
  user: CurrentUser | null;
  preferences: UserPreferences | null;
}

interface CurrentUserContextValue {
  /** undefined = loading; null = unauthenticated; CurrentUser = authenticated */
  currentUser: CurrentUser | null | undefined;
  /** undefined = loading; null = no stored preferences or unauthenticated */
  storedPreferences: UserPreferences | null | undefined;
  refreshCurrentUser: () => Promise<void>;
}

const CurrentUserContext = createContext<CurrentUserContextValue | undefined>(
  undefined,
);

let authMeInFlight: Promise<AuthMeResult> | null = null;
let hasResolvedAuthMe = false;
let resolvedAuthMe: AuthMeResult = { user: null, preferences: null };

function resetAuthMeCache(): void {
  hasResolvedAuthMe = false;
  resolvedAuthMe = { user: null, preferences: null };
  authMeInFlight = null;
}

async function fetchCurrentUserOnce(): Promise<AuthMeResult> {
  if (hasResolvedAuthMe) {
    return resolvedAuthMe;
  }

  if (authMeInFlight) {
    return authMeInFlight;
  }

  authMeInFlight = (async () => {
    try {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await response.json();
      if (data.authenticated && data.user) {
        return {
          user: data.user as CurrentUser,
          preferences: parseAuthMePreferences(data.preferences),
        };
      }
      return { user: null, preferences: null };
    } catch (error) {
      console.error("Error fetching current user:", error);
      return { user: null, preferences: null };
    }
  })();

  try {
    const result = await authMeInFlight;
    hasResolvedAuthMe = true;
    resolvedAuthMe = result;
    return result;
  } finally {
    authMeInFlight = null;
  }
}

function isLoginPath(pathname: string | null): boolean {
  return pathname === "/login" || (pathname?.startsWith("/login") ?? false);
}

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<CurrentUser | null | undefined>(
    undefined,
  );
  const [storedPreferences, setStoredPreferences] = useState<
    UserPreferences | null | undefined
  >(undefined);

  const applyAuthMe = useCallback((result: AuthMeResult) => {
    setCurrentUser(result.user);
    setStoredPreferences(result.user ? result.preferences : null);
  }, []);

  const loadCurrentUser = useCallback(async () => {
    const result = await fetchCurrentUserOnce();
    applyAuthMe(result);
  }, [applyAuthMe]);

  useEffect(() => {
    if (!pathname) {
      return;
    }

    if (isLoginPath(pathname)) {
      resetAuthMeCache();
      setCurrentUser(null);
      setStoredPreferences(null);
      return;
    }

    let cancelled = false;

    void (async () => {
      const result = await fetchCurrentUserOnce();
      if (!cancelled) {
        applyAuthMe(result);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [applyAuthMe, pathname]);

  const refreshCurrentUser = useCallback(async () => {
    if (!pathname || isLoginPath(pathname)) {
      resetAuthMeCache();
      setCurrentUser(null);
      setStoredPreferences(null);
      return;
    }
    resetAuthMeCache();
    setCurrentUser(undefined);
    setStoredPreferences(undefined);
    await loadCurrentUser();
  }, [loadCurrentUser, pathname]);

  const value = useMemo(
    () => ({ currentUser, storedPreferences, refreshCurrentUser }),
    [currentUser, storedPreferences, refreshCurrentUser],
  );

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  );
}

/**
 * Returns the current authenticated user from shared context.
 * Returns `undefined` while the auth check is in-flight (loading).
 * Returns `null` when loading is complete and the user is not authenticated.
 * Returns a `CurrentUser` object when authenticated.
 */
export function useCurrentUser(): CurrentUser | null | undefined {
  const context = useContext(CurrentUserContext);
  if (context === undefined) {
    throw new Error("useCurrentUser must be used within a CurrentUserProvider");
  }
  return context.currentUser;
}

export function useStoredUserPreferences(): UserPreferences | null | undefined {
  const context = useContext(CurrentUserContext);
  if (context === undefined) {
    throw new Error("useStoredUserPreferences must be used within a CurrentUserProvider");
  }
  return context.storedPreferences;
}

export function useRefreshCurrentUser(): () => Promise<void> {
  const context = useContext(CurrentUserContext);
  if (context === undefined) {
    throw new Error(
      "useRefreshCurrentUser must be used within a CurrentUserProvider",
    );
  }
  return context.refreshCurrentUser;
}
