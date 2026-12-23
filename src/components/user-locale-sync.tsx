'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/use-current-user';
import { useUserPreferences } from '@/contexts/user-preferences-context';
import { parseLocaleTag } from '@/lib/locales';
import {
  applyUiLocale,
  getActiveUiLocale,
  readLocaleCookie,
  setLocaleCookie,
} from '@/lib/ui-locale-client';

/**
 * Applies the authenticated user's stored UI language after login / user switch.
 * Seeds from the NEXT_LOCALE cookie when the user has no saved preference yet.
 */
export function UserLocaleSync() {
  const currentUser = useCurrentUser();
  const { preferences, ready, updatePreferences } = useUserPreferences();
  const router = useRouter();
  const lastAppliedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    // undefined = still loading; null = unauthenticated (e.g. login page).
    if (currentUser === undefined || !ready) {
      return;
    }
    if (currentUser === null) {
      lastAppliedUserIdRef.current = null;
      return;
    }
    if (lastAppliedUserIdRef.current === currentUser.id) {
      return;
    }
    lastAppliedUserIdRef.current = currentUser.id;

    void (async () => {
      const storedLocale = preferences.uiLocale ? parseLocaleTag(preferences.uiLocale) : null;

      if (!storedLocale) {
        const cookieLocale = parseLocaleTag(readLocaleCookie() ?? '');
        if (cookieLocale) {
          updatePreferences({ uiLocale: cookieLocale });
        }
        return;
      }

      const active = getActiveUiLocale();
      if (active === storedLocale) {
        setLocaleCookie(storedLocale);
        return;
      }

      await applyUiLocale(storedLocale);
      router.refresh();
    })();
  }, [currentUser, preferences.uiLocale, ready, router, updatePreferences]);

  return null;
}
