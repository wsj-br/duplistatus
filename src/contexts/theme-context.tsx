"use client";

import type { ReactNode } from 'react';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useUserPreferences } from '@/contexts/user-preferences-context';
import type { ThemePreference } from '@/lib/user-preferences';

export type { ThemePreference };

/** Resolved light/dark appearance actually applied to the document */
export type ResolvedTheme = "light" | "dark";

interface ThemeContextProps {
  /** Stored user choice: explicit light/dark, or follow OS */
  themePreference: ThemePreference;
  /** Effective light/dark after resolving `system` via the OS */
  resolvedTheme: ResolvedTheme;
  setThemePreference: (preference: ThemePreference) => void;
  /** Toggles between explicit light and dark (based on current resolved appearance). */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextProps | undefined>(undefined);

/**
 * Returns whether the OS color scheme is dark (`prefers-color-scheme`).
 * Server / non-browser: defaults to `dark` (matches prior SSR behavior).
 */
export function getResolvedSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') {
    return 'dark';
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export const CustomThemeProvider = ({ children }: { children: ReactNode }) => {
  const currentUser = useCurrentUser();
  const { preferences, ready, updatePreferences } = useUserPreferences();
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system');
  const [osResolvedTheme, setOsResolvedTheme] = useState<ResolvedTheme>(getResolvedSystemTheme);

  useEffect(() => {
    if (!ready) {
      return;
    }
    if (currentUser) {
      setThemePreferenceState(preferences.theme);
    }
  }, [currentUser, preferences.theme, ready]);

  // Subscribe to OS theme changes while using "system" preference
  useEffect(() => {
    if (typeof window === 'undefined' || themePreference !== 'system') {
      return;
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = (): void => {
      setOsResolvedTheme(media.matches ? 'dark' : 'light');
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [themePreference]);

  const resolvedTheme: ResolvedTheme = useMemo(
    () => (themePreference === 'system' ? osResolvedTheme : themePreference),
    [themePreference, osResolvedTheme],
  );

  useEffect(() => {
    if (resolvedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [resolvedTheme]);

  const setThemePreference = (preference: ThemePreference): void => {
    setThemePreferenceState(preference);
    if (currentUser) {
      updatePreferences({ theme: preference });
    }
  };

  const toggleTheme = (): void => {
    setThemePreferenceState((prev) => {
      const resolved =
        prev === 'system' ? getResolvedSystemTheme() : prev;
      const next = resolved === 'light' ? 'dark' : 'light';
      if (currentUser) {
        updatePreferences({ theme: next });
      }
      return next;
    });
  };

  return (
    <ThemeContext.Provider
      value={{
        themePreference,
        resolvedTheme,
        setThemePreference,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
