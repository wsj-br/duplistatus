import { db, dbOps } from '@/lib/db';
import { deleteConfiguration, getConfiguration, setConfiguration } from '@/lib/db-utils';
import {
  defaultUserPreferences,
  mergeUserPreferences,
  parseStoredUserPreferencesJson,
  userIdFromPreferencesConfigurationKey,
  userPreferencesConfigurationKey,
  USER_PREFERENCES_KEY_PREFIX,
  type UserPreferences,
  type UserPreferencesPatch,
} from '@/lib/user-preferences';

export function getStoredUserPreferences(userId: string): UserPreferences | null {
  return parseStoredUserPreferencesJson(getConfiguration(userPreferencesConfigurationKey(userId)));
}

export function saveUserPreferences(userId: string, preferences: UserPreferences): void {
  setConfiguration(userPreferencesConfigurationKey(userId), JSON.stringify(preferences));
}

export function patchUserPreferences(userId: string, patch: UserPreferencesPatch): UserPreferences {
  const current = getStoredUserPreferences(userId) ?? defaultUserPreferences;
  const next = mergeUserPreferences(current, patch);
  saveUserPreferences(userId, next);
  return next;
}

export function deleteUserPreferences(userId: string): void {
  deleteConfiguration(userPreferencesConfigurationKey(userId));
}

export function pruneOrphanedUserPreferences(): number {
  const liveUserIds = new Set(
    (dbOps.getAllUsers.all() as Array<{ id: string }>).map((user) => user.id),
  );
  const rows = db.prepare(
    'SELECT key FROM configurations WHERE key LIKE ?',
  ).all(`${USER_PREFERENCES_KEY_PREFIX}%`) as Array<{ key: string }>;

  let removed = 0;
  for (const row of rows) {
    const userId = userIdFromPreferencesConfigurationKey(row.key);
    if (!userId || liveUserIds.has(userId)) {
      continue;
    }
    deleteConfiguration(row.key);
    removed += 1;
  }
  return removed;
}
