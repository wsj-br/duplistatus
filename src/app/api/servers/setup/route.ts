import { NextRequest, NextResponse } from 'next/server';
import { dbOps } from '@/lib/db';
import { getServerInfoById, promoteProvisionalServerId } from '@/lib/db-utils';
import { defaultAPIConfig } from '@/lib/default-config';
import { encryptData, getServerPassword } from '@/lib/secrets';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { getServerAccess, serverAllowed } from '@/lib/server-access';
import { getClientIpAddress } from '@/lib/ip-utils';
import { AuditLogger } from '@/lib/audit-logger';
import { getUniqueServerName } from '@/lib/server-name';
import { redactApiKeyFromUrl } from '@/lib/api-key';
import { isExternalApiKeyRequired } from '@/lib/api-key-auth';
import {
  createProvisionalServerId,
  isProvisionalServerId,
  matchExistingServerId,
  resolveDuplicatiMachineId,
  resolveDuplicatiServerNames,
  type MatchableServerRecord,
} from '@/lib/duplicati-identity';
import {
  DEFAULT_ONBOARDING_MAX_LOG_LINES,
  buildDuplicatiOnboardingSettingsPatch,
  detectProtocolAndConnect,
  getDuplicatiServerSettings,
  getDuplicatiSystemInfo,
  loginToDuplicati,
  normalizeDuplistatusUploadUrl,
  onboardingSettingsMatch,
  patchDuplicatiServerSettings,
} from '@/lib/duplicati-client';

interface OnboardRequestBody {
  serverId?: unknown;
  hostname?: unknown;
  port?: unknown;
  password?: unknown;
  duplistatusUrl?: unknown;
  maxLogLines?: unknown;
}

function asTrimmedString(value: unknown): string | undefined {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

function parsePort(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return defaultAPIConfig.duplicatiPort;
  }
  const port = typeof value === 'number' ? value : Number.parseInt(String(value), 10);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    return null;
  }
  return port;
}

function parseMaxLogLines(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return DEFAULT_ONBOARDING_MAX_LOG_LINES;
  }
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value), 10);
  if (!Number.isInteger(parsed) || parsed < 0) {
    return null;
  }
  return parsed;
}

function parseServerUrl(serverUrl: string): { hostname: string; port: number } | null {
  try {
    const parsed = new URL(serverUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return {
      hostname: parsed.hostname,
      port: parsed.port
        ? Number.parseInt(parsed.port, 10)
        : (parsed.protocol === 'https:' ? 443 : 80),
    };
  } catch {
    return null;
  }
}

function redactSettings(settings: Record<string, string>): Record<string, string> {
  const redacted: Record<string, string> = {};
  for (const [key, value] of Object.entries(settings)) {
    redacted[key] = redactApiKeyFromUrl(value);
  }
  return redacted;
}

export const POST = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  let serverNameForError = 'unknown';
  let serverIdForError = 'unknown';

  try {
    const body = await request.json() as OnboardRequestBody;
    const serverId = asTrimmedString(body.serverId);
    const hostnameInput = asTrimmedString(body.hostname);
    const passwordInput = asTrimmedString(body.password);
    const duplistatusUrlInput = asTrimmedString(body.duplistatusUrl);
    const port = parsePort(body.port);
    const maxLogLines = parseMaxLogLines(body.maxLogLines);

    if (!duplistatusUrlInput) {
      return NextResponse.json({ error: 'Duplistatus URL is required', errorCode: 'INVALID_REQUEST' }, { status: 400 });
    }
    if (port === null) {
      return NextResponse.json({ error: 'Port must be an integer between 1 and 65535', errorCode: 'INVALID_REQUEST' }, { status: 400 });
    }
    if (maxLogLines === null) {
      return NextResponse.json({ error: 'Max log lines must be a non-negative integer', errorCode: 'INVALID_REQUEST' }, { status: 400 });
    }

    let uploadUrl: string;
    try {
      uploadUrl = normalizeDuplistatusUploadUrl(duplistatusUrlInput);
    } catch {
      return NextResponse.json({ error: 'Duplistatus URL must use HTTP or HTTPS', errorCode: 'INVALID_REQUEST' }, { status: 400 });
    }

    const access = getServerAccess(authContext);
    if (serverId && !serverAllowed(access, serverId)) {
      return NextResponse.json({ error: 'Server not found' }, { status: 404 });
    }

    let finalHostname: string;
    let finalPort: number;
    let finalPassword: string;

    if (serverId) {
      const serverInfo = getServerInfoById(serverId);
      if (!serverInfo) {
        return NextResponse.json({ error: 'Server not found' }, { status: 404 });
      }
      serverIdForError = serverId;
      serverNameForError = serverInfo.name;

      if (hostnameInput && passwordInput) {
        finalHostname = hostnameInput;
        finalPort = port;
        finalPassword = passwordInput;
      } else {
        try {
          const storedPassword = passwordInput ?? getServerPassword(serverId);
          if (!storedPassword) {
            return NextResponse.json(
              { error: 'No password stored for this server. Please provide the Duplicati password.', errorCode: 'PASSWORD_REQUIRED' },
              { status: 400 }
            );
          }
          finalPassword = storedPassword;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          if (errorMessage.includes('MASTER_KEY_INVALID')) {
            return NextResponse.json(
              {
                error: 'The master key is no longer valid. All encrypted passwords and settings must be reconfigured.',
                masterKeyInvalid: true,
                errorCode: 'MASTER_KEY_INVALID',
              },
              { status: 400 }
            );
          }
          return NextResponse.json({ error: 'Failed to retrieve server password' }, { status: 500 });
        }

        if (hostnameInput) {
          finalHostname = hostnameInput;
          finalPort = port;
        } else {
          const parsed = parseServerUrl(serverInfo.server_url);
          if (!parsed) {
            return NextResponse.json({ error: 'Invalid server URL format', errorCode: 'INVALID_REQUEST' }, { status: 400 });
          }
          finalHostname = parsed.hostname;
          finalPort = parsed.port;
        }
      }
    } else {
      if (!hostnameInput) {
        return NextResponse.json({ error: 'Hostname is required', errorCode: 'INVALID_REQUEST' }, { status: 400 });
      }
      if (!passwordInput) {
        return NextResponse.json({ error: 'Password is required', errorCode: 'PASSWORD_REQUIRED' }, { status: 400 });
      }
      finalHostname = hostnameInput;
      finalPort = port;
      finalPassword = passwordInput;
    }

    const connection = await detectProtocolAndConnect(finalHostname, finalPort, finalPassword);
    const authToken = await loginToDuplicati(connection, finalPassword);
    const systemInfo = await getDuplicatiSystemInfo(connection, authToken);
    const currentSettings = await getDuplicatiServerSettings(connection, authToken);

    const detectedServerNames = resolveDuplicatiServerNames(systemInfo, currentSettings);
    const detectedServerName = detectedServerNames[0];
    if (!detectedServerName) {
      throw new Error('MachineName is missing from system info');
    }
    serverNameForError = detectedServerName;

    const detectedServerId = await resolveDuplicatiMachineId(systemInfo, async () => currentSettings);
    const allServers = dbOps.getAllServers.all() as MatchableServerRecord[];
    const matchedServerId = matchExistingServerId({
      allServers,
      detectedServerId,
      detectedServerNames,
      providedServerId: serverId,
      baseUrl: connection.baseUrl,
    });

    if (matchedServerId && !serverAllowed(access, matchedServerId)) {
      const existingHidden = getServerInfoById(matchedServerId);
      if (existingHidden) {
        return NextResponse.json({ error: 'Server not found' }, { status: 404 });
      }
    }

    const shouldPromoteProvisional = Boolean(
      matchedServerId &&
      isProvisionalServerId(matchedServerId) &&
      detectedServerId &&
      !allServers.some((server) => server.id === detectedServerId)
    );

    const effectiveServerId = shouldPromoteProvisional
      ? (detectedServerId as string)
      : matchedServerId ?? detectedServerId ?? createProvisionalServerId();

    if (!serverAllowed(access, effectiveServerId)) {
      const existingHidden = getServerInfoById(effectiveServerId);
      if (existingHidden) {
        return NextResponse.json({ error: 'Server not found' }, { status: 404 });
      }
    }
    serverIdForError = effectiveServerId;

    const patch = buildDuplicatiOnboardingSettingsPatch({
      uploadUrl,
      maxLogLines,
      systemInfo,
      currentSettings,
    });
    await patchDuplicatiServerSettings(connection, authToken, patch);
    const verifiedSettings = await getDuplicatiServerSettings(connection, authToken);
    if (!onboardingSettingsMatch(verifiedSettings, patch)) {
      throw new Error('Duplicati did not persist the reporting settings');
    }

    if (shouldPromoteProvisional && matchedServerId) {
      promoteProvisionalServerId({
        provisionalServerId: matchedServerId,
        realServerId: effectiveServerId,
        reportedName: detectedServerName,
      });
    }

    const existingServer = dbOps.getServerById.get(effectiveServerId) as {
      id: string;
      name: string;
      server_url: string;
      alias: string;
      note: string;
      created_at: string;
    } | undefined;

    if (existingServer) {
      dbOps.upsertServer.run({
        id: effectiveServerId,
        name: existingServer.name,
        server_url: connection.baseUrl,
        server_password: encryptData(finalPassword),
        alias: existingServer.alias,
        note: existingServer.note,
      });
    } else {
      const otherNames = allServers
        .filter((server) => server.id !== effectiveServerId)
        .map((server) => server.name);
      dbOps.upsertServer.run({
        id: effectiveServerId,
        name: getUniqueServerName(detectedServerName, otherNames),
        server_url: connection.baseUrl,
        server_password: encryptData(finalPassword),
        alias: '',
        note: '',
      });
    }

    const storedServer = dbOps.getServerById.get(effectiveServerId) as {
      id: string;
      name: string;
      alias: string;
    } | undefined;

    const ipAddress = getClientIpAddress(request);
    const userAgent = request.headers.get('user-agent') || 'unknown';
    await AuditLogger.logServerOperation(
      'server_setup',
      authContext.userId,
      authContext.username,
      effectiveServerId,
      {
        serverName: storedServer?.name ?? detectedServerName,
        serverUrl: connection.baseUrl,
        duplistatusUrl: redactApiKeyFromUrl(uploadUrl),
        maxLogLines,
        appliedSettings: redactSettings(patch),
      },
      ipAddress,
      userAgent
    );

    return NextResponse.json({
      success: true,
      serverId: effectiveServerId,
      serverName: storedServer?.name ?? detectedServerName,
      serverAlias: storedServer?.alias ?? '',
      serverUrl: connection.baseUrl,
      requireApiKey: isExternalApiKeyRequired(),
      appliedSettings: redactSettings(patch),
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Failed to set up server';
    const ipAddress = getClientIpAddress(request);
    const userAgent = request.headers.get('user-agent') || 'unknown';
    await AuditLogger.log({
      userId: authContext.userId,
      username: authContext.username,
      action: 'server_setup',
      category: 'server',
      targetType: 'server',
      targetId: serverIdForError,
      details: {
        serverName: serverNameForError,
        error: errorMessage,
      },
      ipAddress,
      userAgent,
      status: 'error',
      errorMessage,
    });

    const status = errorMessage.includes('Login failed') || errorMessage.includes('unauthorized')
      ? 401
      : 500;
    return NextResponse.json(
      { error: errorMessage },
      { status }
    );
  }
}));
