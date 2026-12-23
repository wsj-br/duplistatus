import crypto from 'crypto';
import { stripCollisionSuffix } from '@/lib/server-name';

/**
 * Duplicati 2.4+ leaves machine-id / machine-name DefaultValue empty on
 * `/api/v1/systeminfo` Options. The configured machine-id is exposed on
 * `/api/v1/serversettings` as `--machine-id` only when overridden; otherwise
 * Duplicati only sends its auto-generated machine-id inside backup report
 * uploads (`Extra["machine-id"]`). When onboarding or collecting before the
 * first upload arrives, duplistatus assigns a provisional `pending-*` server
 * id and promotes it to the real machine-id once an upload reports the
 * matching machine name.
 */

export const DUPLICATI_SERVERSETTINGS_ENDPOINT = '/api/v1/serversettings';
export const PROVISIONAL_SERVER_ID_PREFIX = 'pending-';

export interface DuplicatiCommandLineOption {
  Name?: string;
  name?: string;
  DefaultValue?: string | null;
  defaultValue?: string | null;
}

export interface DuplicatiSystemInfoIdentity {
  MachineName?: string;
  machineName?: string;
  Options?: DuplicatiCommandLineOption[];
  ServerOnlyOptions?: DuplicatiCommandLineOption[];
}

export interface MatchableServerRecord {
  id: string;
  name: string;
  created_at: string;
  server_url?: string;
}

export interface MatchExistingServerOptions {
  allServers: MatchableServerRecord[];
  detectedServerId?: string;
  detectedServerNames: string[];
  providedServerId?: string;
  baseUrl?: string;
}

export function createProvisionalServerId(): string {
  return `${PROVISIONAL_SERVER_ID_PREFIX}${crypto.randomBytes(16).toString('hex')}`;
}

export function isProvisionalServerId(serverId: string | null | undefined): boolean {
  return typeof serverId === 'string' && serverId.startsWith(PROVISIONAL_SERVER_ID_PREFIX);
}

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function normalizeServerUrl(url: string | undefined): string | undefined {
  const trimmed = nonEmptyString(url);
  if (!trimmed) {
    return undefined;
  }
  try {
    const parsed = new URL(trimmed);
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`.toLowerCase();
  } catch {
    return trimmed.replace(/\/+$/, '').toLowerCase();
  }
}

export function getDuplicatiOptionValue(
  options: DuplicatiCommandLineOption[] | undefined,
  optionName: string
): string | undefined {
  if (!options) {
    return undefined;
  }
  const option = options.find((opt) => (opt.Name ?? opt.name) === optionName);
  if (!option) {
    return undefined;
  }
  return nonEmptyString(option.DefaultValue) ?? nonEmptyString(option.defaultValue);
}

export function getDuplicatiMachineIdFromSystemInfo(
  systemInfo: DuplicatiSystemInfoIdentity
): string | undefined {
  return (
    getDuplicatiOptionValue(systemInfo.Options, 'machine-id') ??
    getDuplicatiOptionValue(systemInfo.ServerOnlyOptions, 'machine-id')
  );
}

export function getDuplicatiMachineNameFromSystemInfo(
  systemInfo: DuplicatiSystemInfoIdentity
): string | undefined {
  return (
    nonEmptyString(systemInfo.MachineName) ??
    nonEmptyString(systemInfo.machineName) ??
    getDuplicatiOptionValue(systemInfo.Options, 'machine-name') ??
    getDuplicatiOptionValue(systemInfo.ServerOnlyOptions, 'machine-name')
  );
}

export function getDuplicatiMachineNameFromServerSettings(
  settings: unknown
): string | undefined {
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    return undefined;
  }
  const record = settings as Record<string, unknown>;
  return nonEmptyString(record['--machine-name']) ?? nonEmptyString(record['machine-name']);
}

export function resolveDuplicatiServerNames(
  systemInfo: DuplicatiSystemInfoIdentity,
  serverSettings?: unknown
): string[] {
  const candidates = [
    getDuplicatiMachineNameFromServerSettings(serverSettings),
    getDuplicatiMachineNameFromSystemInfo(systemInfo),
  ];
  const unique: string[] = [];
  for (const name of candidates) {
    if (name && !unique.includes(name)) {
      unique.push(name);
    }
  }
  return unique;
}

export function getDuplicatiMachineIdFromServerSettings(
  settings: unknown
): string | undefined {
  if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
    return undefined;
  }
  const record = settings as Record<string, unknown>;
  return nonEmptyString(record['--machine-id']) ?? nonEmptyString(record['machine-id']);
}

export async function resolveDuplicatiMachineId(
  systemInfo: DuplicatiSystemInfoIdentity,
  loadServerSettings: () => Promise<unknown>
): Promise<string | undefined> {
  const fromSystemInfo = getDuplicatiMachineIdFromSystemInfo(systemInfo);
  if (fromSystemInfo) {
    return fromSystemInfo;
  }

  try {
    return getDuplicatiMachineIdFromServerSettings(await loadServerSettings());
  } catch (error) {
    console.error(
      'Failed to read Duplicati server settings for machine-id:',
      error instanceof Error ? error.message : String(error)
    );
    return undefined;
  }
}

export function matchExistingServerId(options: MatchExistingServerOptions): string | undefined {
  const { allServers, detectedServerId, detectedServerNames, providedServerId, baseUrl } = options;

  if (detectedServerId) {
    const exactIdMatch = allServers.find((server) => server.id === detectedServerId);
    if (exactIdMatch) {
      return exactIdMatch.id;
    }
  }

  for (const candidateName of detectedServerNames) {
    const baseCandidateName = stripCollisionSuffix(candidateName);
    const matchingServers = allServers.filter(
      (server) => stripCollisionSuffix(server.name) === baseCandidateName
    );
    if (matchingServers.length > 0) {
      if (providedServerId && matchingServers.some((server) => server.id === providedServerId)) {
        return providedServerId;
      }
      const sorted = [...matchingServers].sort((a, b) => {
        const aProvisional = isProvisionalServerId(a.id) ? 1 : 0;
        const bProvisional = isProvisionalServerId(b.id) ? 1 : 0;
        if (aProvisional !== bProvisional) {
          return aProvisional - bProvisional;
        }
        return b.created_at.localeCompare(a.created_at);
      });
      return sorted[0].id;
    }
  }

  if (providedServerId && allServers.some((server) => server.id === providedServerId)) {
    return providedServerId;
  }

  const normalizedUrl = normalizeServerUrl(baseUrl);
  if (normalizedUrl) {
    const provisionalByUrl = allServers
      .filter((server) => isProvisionalServerId(server.id) && normalizeServerUrl(server.server_url) === normalizedUrl)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (provisionalByUrl.length > 0) {
      return provisionalByUrl[0].id;
    }
  }

  return undefined;
}
