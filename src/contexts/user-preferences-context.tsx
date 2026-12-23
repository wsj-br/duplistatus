'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useCurrentUser, useStoredUserPreferences } from '@/contexts/current-user-context';
import {
  defaultUserPreferences,
  mergeUserPreferences,
  type UserPreferences,
  type UserPreferencesPatch,
} from '@/lib/user-preferences';
import {
  patchUserPreferencesRequest,
  readLegacyUserPreferences,
} from '@/lib/user-preferences-client';
import { setUserLocalStorageItem } from '@/lib/user-local-storage';

interface UserPreferencesContextValue {
  preferences: UserPreferences;
  ready: boolean;
  updatePreferences: (patch: UserPreferencesPatch) => void;
}

const UserPreferencesContext = createContext<UserPreferencesContextValue | undefined>(undefined);

const SAVE_DEBOUNCE_MS = 300;

export function UserPreferencesProvider({ children }: { children: React.ReactNode }) {
  const currentUser = useCurrentUser();
  const storedPreferences = useStoredUserPreferences();
  const [preferences, setPreferences] = useState<UserPreferences>(defaultUserPreferences);
  const [ready, setReady] = useState(false);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const pendingPatchRef = useRef<UserPreferencesPatch>({});
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushPendingSave = useCallback(async () => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const patch = pendingPatchRef.current;
    pendingPatchRef.current = {};
    if (Object.keys(patch).length === 0) {
      return;
    }
    try {
      const saved = await patchUserPreferencesRequest(patch);
      setPreferences(saved);
    } catch (error) {
      console.error('Failed to save user preferences:', error);
    }
  }, []);

  const scheduleSave = useCallback((patch: UserPreferencesPatch) => {
    pendingPatchRef.current = { ...pendingPatchRef.current, ...patch };
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = setTimeout(() => {
      void flushPendingSave();
    }, SAVE_DEBOUNCE_MS);
  }, [flushPendingSave]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setReady(true);
      return;
    }
    if (currentUser === undefined || storedPreferences === undefined) {
      return;
    }
    if (currentUser === null) {
      setLoadedUserId(null);
      setPreferences(defaultUserPreferences);
      setReady(true);
      return;
    }
    if (loadedUserId === currentUser.id) {
      return;
    }

    let cancelled = false;

    void (async () => {
      if (storedPreferences) {
        if (!cancelled) {
          setPreferences(storedPreferences);
          setLoadedUserId(currentUser.id);
          setReady(true);
        }
        return;
      }

      const imported = readLegacyUserPreferences(currentUser.id);
      const next = imported ?? defaultUserPreferences;

      if (!cancelled) {
        setPreferences(next);
        setLoadedUserId(currentUser.id);
        setReady(true);
      }

      if (imported) {
        try {
          const saved = await patchUserPreferencesRequest(imported);
          if (!cancelled) {
            setPreferences(saved);
          }
        } catch (error) {
          console.error('Failed to import browser preferences:', error);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentUser, loadedUserId, storedPreferences]);

  useEffect(() => {
    return () => {
      void flushPendingSave();
    };
  }, [flushPendingSave]);

  const updatePreferences = useCallback((patch: UserPreferencesPatch) => {
    setPreferences((current) => mergeUserPreferences(current, patch));
    if (currentUser?.id) {
      scheduleSave(patch);
    }
  }, [currentUser, scheduleSave]);

  useEffect(() => {
    if (!currentUser?.id || !ready) {
      return;
    }
    setUserLocalStorageItem('theme', currentUser.id, preferences.theme);
  }, [currentUser, preferences.theme, ready]);

  const value = useMemo(
    () => ({ preferences, ready, updatePreferences }),
    [preferences, ready, updatePreferences],
  );

  return (
    <UserPreferencesContext.Provider value={value}>
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences(): UserPreferencesContextValue {
  const context = useContext(UserPreferencesContext);
  if (context === undefined) {
    throw new Error('useUserPreferences must be used within a UserPreferencesProvider');
  }
  return context;
}
