import { authenticatedRequestWithRecovery } from '@/lib/client-session-csrf';
import { parseLocaleTag } from '@/lib/locales';
import { getUserLocalStorageItem } from '@/lib/user-local-storage';
import { UI_LOCALE_STORAGE_KEY } from '@/lib/ui-locale-client';
import {
  defaultUserPreferences,
  mergeUserPreferences,
  parseStoredUserPreferences,
  type UserPreferences,
  type UserPreferencesPatch,
} from '@/lib/user-preferences';

const CONFIG_STORAGE_KEY = 'duplistatus-config';
const THEME_STORAGE_KEY = 'theme';
const VIEW_MODE_STORAGE_KEY = 'dashboard-view-mode';
const SIDE_PANEL_STORAGE_KEY = 'overview-side-panel';
const TABLE_SORT_STORAGE_KEY = 'dashboard-table-sort';

function parseJson(raw: string | null): unknown {
  if (!raw || raw.trim() === '') {
    return null;
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

/**
 * Read leftover per-user localStorage values so they can be imported once
 * when the database has no `user.<id>` row yet.
 */
export function readLegacyUserPreferences(userId: string): UserPreferences | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const patch: Record<string, unknown> = {};
  const savedConfig = parseJson(getUserLocalStorageItem(CONFIG_STORAGE_KEY, userId));
  if (savedConfig && typeof savedConfig === 'object' && savedConfig !== null) {
    Object.assign(patch, savedConfig);
    delete patch.databaseCleanupPeriod;
  }

  const theme = getUserLocalStorageItem(THEME_STORAGE_KEY, userId);
  if (theme) {
    patch.theme = theme;
  }

  const uiLocale = parseLocaleTag(getUserLocalStorageItem(UI_LOCALE_STORAGE_KEY, userId) ?? '');
  if (uiLocale) {
    patch.uiLocale = uiLocale;
  }

  const viewMode = getUserLocalStorageItem(VIEW_MODE_STORAGE_KEY, userId);
  if (viewMode) {
    patch.dashboardViewMode = viewMode;
  }

  const sidePanel = getUserLocalStorageItem(SIDE_PANEL_STORAGE_KEY, userId);
  if (sidePanel) {
    patch.overviewSidePanel = sidePanel;
  }

  const tableSort = parseJson(getUserLocalStorageItem(TABLE_SORT_STORAGE_KEY, userId));
  if (tableSort) {
    patch.dashboardTableSort = tableSort;
  }

  if (Object.keys(patch).length === 0) {
    return null;
  }

  return mergeUserPreferences(defaultUserPreferences, parseStoredUserPreferences(patch));
}

export function parseAuthMePreferences(raw: unknown): UserPreferences | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  return parseStoredUserPreferences(raw);
}

export async function patchUserPreferencesRequest(
  patch: UserPreferencesPatch,
): Promise<UserPreferences> {
  const response = await authenticatedRequestWithRecovery('/api/user/preferences', {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  if (!response.ok) {
    throw new Error(`Failed to save user preferences (${response.status})`);
  }
  const data = await response.json() as { preferences?: unknown };
  return parseStoredUserPreferences(data.preferences);
}
