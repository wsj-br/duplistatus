import https from 'https';
import http from 'http';
import { defaultAPIConfig } from '@/lib/default-config';
import {
  compareVersionNumbers,
  parseDuplicatiVersion,
} from '@/lib/duplicati-version';
import {
  DUPLICATI_SERVERSETTINGS_ENDPOINT,
  type DuplicatiCommandLineOption,
  type DuplicatiSystemInfoIdentity,
} from '@/lib/duplicati-identity';

export const DUPLICATI_LOGIN_ENDPOINT = '/api/v1/auth/login';
export const DUPLICATI_SYSTEMINFO_ENDPOINT = '/api/v1/systeminfo';
export const DUPLICATI_JSON_URLS_MIN_VERSION = '2.0.9.106';
export const DUPLICATI_ALLOW_PATHS_MIN_VERSION = '2.4.1.0';
export const DEFAULT_ONBOARDING_MAX_LOG_LINES = 500;

export interface DuplicatiRequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  timeout?: number;
  agent?: https.Agent;
}

export interface DuplicatiRequestResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
}

export interface DuplicatiConnection {
  baseUrl: string;
  requestOptions: DuplicatiRequestOptions;
  protocol: string;
}

export interface DuplicatiSystemInfo extends DuplicatiSystemInfoIdentity {
  ServerVersion?: string;
  serverVersion?: string;
  ServerVersionName?: string;
  serverVersionName?: string;
  Options?: DuplicatiCommandLineOption[];
  ServerOnlyOptions?: DuplicatiCommandLineOption[];
}

export type DuplicatiServerSettings = Record<string, string>;

export interface DuplicatiOnboardingPatchInput {
  uploadUrl: string;
  maxLogLines: number;
  systemInfo: DuplicatiSystemInfo;
  currentSettings: DuplicatiServerSettings;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionNames(systemInfo: DuplicatiSystemInfo): Set<string> {
  const names = new Set<string>();
  for (const option of [...(systemInfo.Options ?? []), ...(systemInfo.ServerOnlyOptions ?? [])]) {
    const name = option.Name ?? option.name;
    if (typeof name === 'string' && name.trim() !== '') {
      names.add(name.replace(/^--/, ''));
    }
  }
  return names;
}

export function getDuplicatiServerVersion(systemInfo: DuplicatiSystemInfo): string | null {
  const candidates = [
    systemInfo.ServerVersion,
    systemInfo.serverVersion,
    systemInfo.ServerVersionName,
    systemInfo.serverVersionName,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && candidate.trim() !== '') {
      return candidate.trim();
    }
  }
  return null;
}

function padVersionNumber(versionNumber: string): string {
  const parts = versionNumber.split('.');
  while (parts.length < 4) {
    parts.push('0');
  }
  return parts.join('.');
}

export function duplicatiVersionAtLeast(rawVersion: string | null, minimum: string): boolean | null {
  if (!rawVersion) {
    return null;
  }
  const parsed = parseDuplicatiVersion(rawVersion);
  const parsedMinimum = parseDuplicatiVersion(minimum);
  if (!parsed || !parsedMinimum) {
    return null;
  }
  return compareVersionNumbers(
    padVersionNumber(parsed.versionNumber),
    padVersionNumber(parsedMinimum.versionNumber)
  ) >= 0;
}

export function normalizeDuplistatusUploadUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  const parsed = new URL(trimmed);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Duplistatus URL must use HTTP or HTTPS');
  }

  const pathname = parsed.pathname.replace(/\/+$/, '') || '/';
  if (pathname === '/') {
    parsed.pathname = '/api/upload';
  } else if (pathname === '/api') {
    parsed.pathname = '/api/upload';
  } else if (!pathname.endsWith('/api/upload')) {
    parsed.pathname = `${pathname}/api/upload`.replace(/\/{2,}/g, '/');
  } else {
    parsed.pathname = pathname;
  }

  return parsed.toString().replace(/\/$/, '');
}

function splitHttpUrls(value: string | undefined): string[] {
  if (!value || value.trim() === '') {
    return [];
  }
  return value
    .split(/[;,]/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function urlsEquivalent(left: string, right: string): boolean {
  try {
    const leftUrl = new URL(left);
    const rightUrl = new URL(right);
    return leftUrl.origin === rightUrl.origin
      && leftUrl.pathname.replace(/\/+$/, '') === rightUrl.pathname.replace(/\/+$/, '')
      && leftUrl.search === rightUrl.search;
  } catch {
    return left.trim() === right.trim();
  }
}

function isDuplistatusUploadUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/\/+$/, '').endsWith('/api/upload');
  } catch {
    return url.includes('/api/upload');
  }
}

function mergeHttpUrls(existing: string | undefined, uploadUrl: string): string {
  const remaining = splitHttpUrls(existing).filter((url) => !isDuplistatusUploadUrl(url) && !urlsEquivalent(url, uploadUrl));
  remaining.push(uploadUrl);
  return remaining.join(';');
}

function settingValue(settings: DuplicatiServerSettings, optionName: string): string {
  return settings[`--${optionName}`] ?? settings[optionName] ?? '';
}

export function buildDuplicatiOnboardingSettingsPatch(
  input: DuplicatiOnboardingPatchInput
): Record<string, string> {
  const uploadUrl = normalizeDuplistatusUploadUrl(input.uploadUrl);
  const advertised = optionNames(input.systemInfo);
  const version = getDuplicatiServerVersion(input.systemInfo);
  const supportsJsonUrls = duplicatiVersionAtLeast(version, DUPLICATI_JSON_URLS_MIN_VERSION);
  const useJsonUrls = supportsJsonUrls === true
    || (supportsJsonUrls === null && advertised.has('send-http-json-urls'));

  const patch: Record<string, string> = {
    '--send-http-log-level': 'Information',
    '--send-http-max-log-lines': String(input.maxLogLines),
  };

  if (useJsonUrls) {
    patch['--send-http-json-urls'] = mergeHttpUrls(
      settingValue(input.currentSettings, 'send-http-json-urls'),
      uploadUrl
    );

    const legacyUrl = settingValue(input.currentSettings, 'send-http-url');
    if (legacyUrl && isDuplistatusUploadUrl(legacyUrl)) {
      const remainingLegacy = splitHttpUrls(legacyUrl).filter((url) => !isDuplistatusUploadUrl(url));
      patch['--send-http-url'] = remainingLegacy.join(';');
      if (remainingLegacy.length === 0) {
        patch['--send-http-result-output-format'] = '';
      }
    }
  } else {
    patch['--send-http-url'] = uploadUrl;
    patch['--send-http-result-output-format'] = 'Json';
  }

  const supportsAllowPaths = duplicatiVersionAtLeast(version, DUPLICATI_ALLOW_PATHS_MIN_VERSION);
  if (
    supportsAllowPaths === true
    || supportsAllowPaths === null
    || advertised.has('allow-paths-in-log-messages')
  ) {
    patch['--allow-paths-in-log-messages'] = 'true';
  }

  return patch;
}

export async function makeDuplicatiRequest(
  url: string,
  options: DuplicatiRequestOptions
): Promise<DuplicatiRequestResponse> {
  const { timeout = defaultAPIConfig.requestTimeout, ...requestOptions } = options;

  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;

    const req = protocol.request(url, requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        clearTimeout(connectTimer);
        const statusCode = res.statusCode ?? 500;
        const trimmed = data.trim();
        let parsedData: unknown = null;
        if (trimmed !== '') {
          try {
            parsedData = JSON.parse(trimmed);
          } catch (error) {
            if (statusCode >= 200 && statusCode < 300) {
              parsedData = trimmed;
            } else {
              reject(error);
              return;
            }
          }
        }
        resolve({
          ok: statusCode >= 200 && statusCode < 300,
          status: statusCode,
          statusText: res.statusMessage ?? 'Unknown status',
          json: async () => parsedData,
        });
      });
    });

    const connectTimer = setTimeout(() => {
      req.destroy(new Error(`Connection timed out after ${timeout}ms`));
    }, timeout);

    req.on('socket', (socket) => {
      socket.once('connect', () => clearTimeout(connectTimer));
    });

    req.setTimeout(timeout, () => {
      req.destroy(new Error(`Idle timeout after ${timeout}ms`));
    });

    req.on('error', reject);

    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

export async function detectProtocolAndConnect(
  hostname: string,
  port: number,
  password: string
): Promise<DuplicatiConnection> {
  const loginBody = JSON.stringify({
    Password: password,
    RememberMe: true,
  });

  const attempts: Array<{
    protocol: string;
    baseUrl: string;
    requestOptions: DuplicatiRequestOptions;
  }> = [
    {
      protocol: 'https',
      baseUrl: `https://${hostname}:${port}`,
      requestOptions: {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        agent: new https.Agent({
          rejectUnauthorized: false,
        }),
      },
    },
    {
      protocol: 'http',
      baseUrl: `http://${hostname}:${port}`,
      requestOptions: {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
      },
    },
  ];

  const errors: string[] = [];

  for (const attempt of attempts) {
    try {
      const loginResponse = await makeDuplicatiRequest(`${attempt.baseUrl}${DUPLICATI_LOGIN_ENDPOINT}`, {
        ...attempt.requestOptions,
        method: 'POST',
        body: loginBody,
        timeout: defaultAPIConfig.requestTimeout,
      });

      if (loginResponse.ok || loginResponse.status === 401) {
        return {
          baseUrl: attempt.baseUrl,
          requestOptions: attempt.requestOptions,
          protocol: attempt.protocol,
        };
      }

      errors.push(`${attempt.protocol.toUpperCase()}: ${loginResponse.statusText}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      errors.push(`${attempt.protocol.toUpperCase()}: ${errorMessage}`);
    }
  }

  throw new Error(`Could not establish connection with any protocol. Attempts failed:\n${errors.join('\n')}`);
}

export async function loginToDuplicati(
  connection: DuplicatiConnection,
  password: string
): Promise<string> {
  const loginResponse = await makeDuplicatiRequest(`${connection.baseUrl}${DUPLICATI_LOGIN_ENDPOINT}`, {
    ...connection.requestOptions,
    method: 'POST',
    body: JSON.stringify({
      Password: password,
      RememberMe: true,
    }),
  });

  if (!loginResponse.ok) {
    throw new Error(`Login failed: ${loginResponse.statusText}`);
  }

  const loginData = await loginResponse.json();
  const authToken = isRecord(loginData) && typeof loginData.AccessToken === 'string'
    ? loginData.AccessToken
    : undefined;

  if (!authToken) {
    throw new Error('No authentication token received');
  }

  return authToken;
}

function authorizedOptions(
  connection: DuplicatiConnection,
  authToken: string,
  extra?: DuplicatiRequestOptions
): DuplicatiRequestOptions {
  return {
    ...connection.requestOptions,
    ...extra,
    headers: {
      ...connection.requestOptions.headers,
      ...extra?.headers,
      Authorization: `Bearer ${authToken}`,
    },
  };
}

export async function getDuplicatiSystemInfo(
  connection: DuplicatiConnection,
  authToken: string
): Promise<DuplicatiSystemInfo> {
  const response = await makeDuplicatiRequest(`${connection.baseUrl}${DUPLICATI_SYSTEMINFO_ENDPOINT}`, {
    ...authorizedOptions(connection, authToken),
  });
  if (!response.ok) {
    throw new Error(`Failed to get system info: ${response.statusText}`);
  }
  return await response.json() as DuplicatiSystemInfo;
}

export async function getDuplicatiServerSettings(
  connection: DuplicatiConnection,
  authToken: string
): Promise<DuplicatiServerSettings> {
  const response = await makeDuplicatiRequest(`${connection.baseUrl}${DUPLICATI_SERVERSETTINGS_ENDPOINT}`, {
    ...authorizedOptions(connection, authToken),
  });
  if (!response.ok) {
    throw new Error(`Failed to get server settings: ${response.statusText}`);
  }
  const payload = await response.json();
  if (!isRecord(payload)) {
    throw new Error('Duplicati server settings response was not an object');
  }
  const settings: DuplicatiServerSettings = {};
  for (const [key, value] of Object.entries(payload)) {
    if (typeof value === 'string') {
      settings[key] = value;
    } else if (value == null) {
      settings[key] = '';
    } else {
      settings[key] = String(value);
    }
  }
  return settings;
}

export async function patchDuplicatiServerSettings(
  connection: DuplicatiConnection,
  authToken: string,
  patch: Record<string, string>
): Promise<void> {
  const response = await makeDuplicatiRequest(`${connection.baseUrl}${DUPLICATI_SERVERSETTINGS_ENDPOINT}`, {
    ...authorizedOptions(connection, authToken, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  });
  if (!response.ok) {
    throw new Error(`Failed to update Duplicati server settings: ${response.statusText}`);
  }
}

export function onboardingSettingsMatch(
  settings: DuplicatiServerSettings,
  patch: Record<string, string>
): boolean {
  for (const [key, expected] of Object.entries(patch)) {
    const actual = settings[key] ?? settings[key.replace(/^--/, '')] ?? '';
    if (key === '--send-http-json-urls' || key === '--send-http-url') {
      const expectedUrls = splitHttpUrls(expected);
      const actualUrls = splitHttpUrls(actual);
      if (expectedUrls.some((url) => !actualUrls.some((actualUrl) => urlsEquivalent(actualUrl, url)))) {
        return false;
      }
      continue;
    }
    if (actual !== expected) {
      // Duplicati may persist booleans as True/true
      if (expected.toLowerCase() === 'true' && actual.toLowerCase() === 'true') {
        continue;
      }
      return false;
    }
  }
  return true;
}
