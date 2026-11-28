import { NextRequest, NextResponse } from 'next/server';
import { dbOps, parseDurationToSeconds } from '@/lib/db';
import { dbUtils, getConfigBackupSettings, getServerInfoById, clearRequestCache } from '@/lib/db-utils';
import { extractAvailableBackups } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';
import https from 'https';
import http from 'http';
import { defaultAPIConfig } from '@/lib/default-config';
import { setConfiguration } from '@/lib/db-utils';
import { encryptData, getServerPassword } from '@/lib/secrets';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAuth } from '@/lib/auth-middleware';
import { getServerAccess, serverAllowed } from '@/lib/server-access';
import { getClientIpAddress } from '@/lib/ip-utils';
import { AuditLogger } from '@/lib/audit-logger';
import { getUniqueServerName, stripCollisionSuffix } from '@/lib/server-name';
import {
  DUPLICATI_SERVERSETTINGS_ENDPOINT,
  getDuplicatiMachineNameFromSystemInfo,
  resolveDuplicatiMachineId,
} from '@/lib/duplicati-identity';

// Type definitions for API responses
interface SystemInfoOption {
  Name: string;
  DefaultValue: string;
}

interface SystemInfo {
  MachineName: string;
  Options?: SystemInfoOption[];
  ServerOnlyOptions?: SystemInfoOption[];
  CompressionModules?: unknown[];
  EncryptionModules?: unknown[];
  BackendModules?: unknown[];
  GenericModules?: unknown[];
  WebModules?: unknown[];
  ConnectionModules?: unknown[];
  SecretProviderModules?: unknown[];
  ServerModules?: unknown[];
  LogLevels?: unknown[];
  SupportedLocales?: unknown[];
}

interface BackupInfo {
  Backup: {
    ID: string;
    Name: string;
    TargetURL?: string;
  };
  Schedule?: {
    ID: number;
    Tags: string[];
    Time: string;
    Repeat: string;
    LastRun: string;
    Rule: string; // Changed from object to string
    AllowedDays: string[];
  };
}

interface LogEntry {
  Message: string;
}

interface CollectedBackupLog {
  backupId: string;
  backupName: string | undefined;
  messages: unknown[];
}

function sanitizeBackupsForDownload(backups: BackupInfo[]): BackupInfo[] {
  if (!Array.isArray(backups)) {
    return [];
  }

  return backups.map((backup) => ({
    ...backup,
    Backup: {
      ...backup.Backup,
      TargetURL: backup.Backup.TargetURL
        ? `${backup.Backup.TargetURL.split(':')[0]}:***--REDACTED--***`
        : backup.Backup.TargetURL
    }
  }));
}

function filterSystemInfoForDownload(systemInfo: SystemInfo): SystemInfo {
  const filteredSystemInfo: SystemInfo = {
    ...systemInfo
  };

  delete filteredSystemInfo.CompressionModules;
  delete filteredSystemInfo.EncryptionModules;
  delete filteredSystemInfo.BackendModules;
  delete filteredSystemInfo.GenericModules;
  delete filteredSystemInfo.WebModules;
  delete filteredSystemInfo.ConnectionModules;
  delete filteredSystemInfo.SecretProviderModules;
  delete filteredSystemInfo.ServerModules;
  delete filteredSystemInfo.LogLevels;
  delete filteredSystemInfo.SupportedLocales;

  return filteredSystemInfo;
}

function parseLogMessageForDownload(log: unknown): unknown {
  if (!log || typeof log !== 'object') {
    return { Message: log };
  }

  const entry = log as Record<string, unknown>;
  if (typeof entry.Message !== 'string') {
    return entry;
  }

  try {
    return {
      ...entry,
      Message: JSON.parse(entry.Message)
    };
  } catch {
    return entry;
  }
}

function toCollectedLogMessages(rawLogs: unknown): unknown[] {
  const logEntries = Array.isArray(rawLogs) ? rawLogs : [rawLogs];
  return logEntries.map(parseLogMessageForDownload);
}

function buildCollectedJsonDownload(params: {
  systemInfo?: SystemInfo;
  backups?: BackupInfo[];
  backupLogs: CollectedBackupLog[];
  collectionError?: string;
}): string {
  const payload: Record<string, unknown> = {
    system_info: params.systemInfo ? filterSystemInfoForDownload(params.systemInfo) : null,
    backups: params.backups ? sanitizeBackupsForDownload(params.backups) : [],
    backup_logs: params.backupLogs
  };

  if (params.collectionError) {
    payload.collection_error = params.collectionError;
  }

  return JSON.stringify(payload, null, 2);
}

function hasReceivedCollectData(
  systemInfo: SystemInfo | undefined,
  backups: BackupInfo[] | undefined,
  backupLogs: CollectedBackupLog[]
): boolean {
  return systemInfo !== undefined || backups !== undefined || backupLogs.length > 0;
}

interface RequestOptions {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  timeout?: number;
  agent?: https.Agent;
}

interface RequestResponse {
  ok: boolean;
  status: number;
  statusText: string;
  json: () => Promise<unknown>;
}



// Helper function to make HTTP/HTTPS requests
async function makeRequest(url: string, options: RequestOptions): Promise<RequestResponse> {
  const { timeout = defaultAPIConfig.requestTimeout, ...requestOptions } = options;

  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;

    // kick off the request
    const req = protocol.request(url, requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        clearTimeout(connectTimer);
        try {
          const parsedData = JSON.parse(data);
          const statusCode = res.statusCode ?? 500;
          resolve({
            ok: statusCode >= 200 && statusCode < 300,
            status: statusCode,
            statusText: res.statusMessage ?? 'Unknown status',
            json: async () => parsedData
          });
        } catch (error) {
          reject(error);
        }
      });
    });

    // 1) CONNECTION‐TIMEOUT: if socket never connects within `timeout`
    const connectTimer = setTimeout(() => {
      req.destroy(new Error(`Connection timed out after ${timeout}ms`));
    }, timeout);

    // once the socket is assigned, we can also clear the connect timer on "connect"
    req.on('socket', (socket) => {
      socket.once('connect', () => clearTimeout(connectTimer));
    });

    // 2) IDLE‐TIMEOUT (what you already had)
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

// Helper function to automatically detect the best protocol and connection options
async function detectProtocolAndConnect(
  hostname: string,
  port: number,
  password: string
): Promise<{
  baseUrl: string;
  requestOptions: RequestOptions;
  protocol: string;
}> {
  const loginEndpoint = '/api/v1/auth/login';
  const loginBody = JSON.stringify({
    Password: password,
    RememberMe: true
  });

  // Protocol attempts in order of preference
  const attempts = [
    {
      protocol: 'https',
      baseUrl: `https://${hostname}:${port}`,
      requestOptions: {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        agent: new https.Agent({
          rejectUnauthorized: false // Allow self-signed certificates
        })
      }
    },
    {
      protocol: 'http',
      baseUrl: `http://${hostname}:${port}`,
      requestOptions: {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      }
    }
  ];

  const errors: string[] = [];

  for (const attempt of attempts) {
    try {
      const loginResponse = await makeRequest(`${attempt.baseUrl}${loginEndpoint}`, {
        ...attempt.requestOptions,
        method: 'POST',
        body: loginBody,
        timeout: defaultAPIConfig.requestTimeout
      });

      // If we get a response (success or authentication failure), the connection works
      if (loginResponse.ok || loginResponse.status === 401) {
        return {
          baseUrl: attempt.baseUrl,
          requestOptions: attempt.requestOptions,
          protocol: attempt.protocol
        };
      }
      
      errors.push(`${attempt.protocol.toUpperCase()}: ${loginResponse.statusText}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      errors.push(`${attempt.protocol.toUpperCase()}: ${errorMessage}`);
    }
  }

  // All attempts failed
  throw new Error(`Could not establish connection with any protocol. Attempts failed:\n${errors.join('\n')}`);
}

// Helper function to extract AllowedWeekDays from Rule string
function extractAllowedWeekDaysFromRule(ruleString: string): string {
  if (!ruleString) {
    return '';
  }
  
  // Parse format: "AllowedWeekDays=Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday"
  const match = ruleString.match(/AllowedWeekDays=([^,]+(?:,[^,]+)*)/);
  return match ? match[1] : '';
}

// Helper function to parse AllowedWeekDays string to number array
function parseAllowedWeekDays(allowedWeekDaysString: string): number[] {
  if (!allowedWeekDaysString) {
    return [0, 1, 2, 3, 4, 5, 6]; // Default to all days
  }
  
  // Map day names to numbers (0=Sunday, 1=Monday, etc.)
  const dayMap: Record<string, number> = {
    'Sunday': 0, 'sun': 0,
    'Monday': 1, 'mon': 1,
    'Tuesday': 2, 'tue': 2,
    'Wednesday': 3, 'wed': 3,
    'Thursday': 4, 'thu': 4,
    'Friday': 5, 'fri': 5,
    'Saturday': 6, 'sat': 6
  };
  
  // Parse the string format: "Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday"
  const days = allowedWeekDaysString.split(',').map(day => day.trim());
  const dayNumbers = days.map(day => dayMap[day]).filter(num => num !== undefined);
  
  // If no valid days found, return all days
  return dayNumbers.length > 0 ? dayNumbers : [0, 1, 2, 3, 4, 5, 6];
}


// Simple in-memory lock for backup settings updates to prevent race conditions
const backupSettingsLock = new Map<string, Promise<void>>();

// Helper function to update backup settings with schedule information
async function updateBackupSettingsWithSchedule(
  serverId: string, 
  backupName: string, 
  repeatInterval: string, 
  allowedWeekDays: number[],
  scheduleTime?: string,
  lastRunTime?: string
): Promise<void> {
  const backupKey = `${serverId}:${backupName}`;
  
  // Check if there's already an update in progress for this backup
  if (backupSettingsLock.has(backupKey)) {
    // Wait for the existing update to complete
    await backupSettingsLock.get(backupKey);
  }
  
  // Create a new promise for this update
  const updatePromise = (async () => {
    try {
      // Get current backup settings
      const currentBackupSettings = await getConfigBackupSettings();
      
      // Get or create backup settings for this backup
      let backupSettings = currentBackupSettings[backupKey];
      if (!backupSettings) {
        // Import default configuration
        const { defaultBackupNotificationConfig } = await import('@/lib/default-config');
        backupSettings = { ...defaultBackupNotificationConfig };
      }
      
      // Update with schedule information
      backupSettings.expectedInterval = repeatInterval;
      backupSettings.allowedWeekDays = allowedWeekDays;
      
      // Update schedule time (Schedule.Time - next scheduled run)
      if (scheduleTime) {
        backupSettings.time = scheduleTime;
      }
      
      // Update last backup date (Schedule.LastRun - last successful backup)
      if (lastRunTime) {
        backupSettings.lastBackupDate = lastRunTime;
      }
      
      // Update the settings
      currentBackupSettings[backupKey] = backupSettings;
      
      // Save to database
      setConfiguration('backup_settings', JSON.stringify(currentBackupSettings));
      
    } catch (error) {
      console.error(`Error updating backup settings for ${backupName}:`, error instanceof Error ? error.message : String(error));
      throw error;
    } finally {
      // Remove the lock when done
      backupSettingsLock.delete(backupKey);
    }
  })();
  
  // Store the promise in the lock map
  backupSettingsLock.set(backupKey, updatePromise);
  
  // Wait for the update to complete
  await updatePromise;
}

export const POST = withCSRF(requireAuth(async (request: NextRequest, authContext) => {
  // Store server info for error logging
  let providedServerId: string | undefined;
  let serverNameForError: string | undefined;
  let downloadJson = false;
  let receivedSystemInfo: SystemInfo | undefined;
  let receivedBackups: BackupInfo[] | undefined;
  const collectedJsonData: CollectedBackupLog[] = [];

  const buildDownloadPayload = (collectionError?: string): string | undefined => {
    if (!downloadJson) {
      return undefined;
    }
    if (!hasReceivedCollectData(receivedSystemInfo, receivedBackups, collectedJsonData)) {
      return undefined;
    }
    return buildCollectedJsonDownload({
      systemInfo: receivedSystemInfo,
      backups: receivedBackups,
      backupLogs: collectedJsonData,
      collectionError
    });
  };
  
  try {
    const requestBody = await request.json();
    const { 
      hostname, 
      port = defaultAPIConfig.duplicatiPort, 
      password, 
      serverId,
      downloadJson: downloadJsonRequested = false
    } = requestBody;
    downloadJson = Boolean(downloadJsonRequested);
    
    providedServerId = serverId;
    const access = getServerAccess(authContext);
    if (serverId && !serverAllowed(access, serverId)) {
      return NextResponse.json({ error: 'Server not found' }, { status: 404 });
    }

    let finalHostname: string;
    let finalPort: number;
    let finalPassword: string;

    // Handle three types of calls: hostname/port, serverID only, or serverID with updates
    if (serverId) {
      // Get server information from database
      const serverInfo = getServerInfoById(serverId);
      if (!serverInfo) {
        return NextResponse.json(
          { error: 'Server not found' },
          { status: 404 }
        );
      }

      // Check if hostname and password are provided (update case)
      if (hostname && password) {
        // Update case: use provided hostname/port/password and update database
        finalHostname = hostname;
        finalPort = port;
        finalPassword = password;
        
        // Update server URL and password in database
        // Let detectProtocolAndConnect determine the correct protocol
        await detectProtocolAndConnect(hostname, port, password);
        // Note: We'll update the server after getting the machine-id from the connection
      } else {
        // ServerID only case: get password from database
        try {
          const serverPassword = getServerPassword(serverId);
          if (!serverPassword) {
            return NextResponse.json(
              { 
                error: `No password stored for this server. Please provide hostname and password to update server credentials, or set the password in Settings.`,
                serverInfo: serverInfo
              },
              { status: 404 }
            );
          }
          finalPassword = serverPassword;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : String(error);
          
          // Check if this is a master key error
          if (errorMessage.includes('MASTER_KEY_INVALID')) {
            return NextResponse.json(
              { 
                error: 'The master key is no longer valid. All encrypted passwords and settings must be reconfigured.',
                masterKeyInvalid: true
              },
              { status: 400 }
            );
          }
          
          return NextResponse.json(
            { error: 'Failed to retrieve server password' },
            { status: 500 }
          );
        }

        // Parse server_url to extract hostname and port
        try {
          const serverUrl = new URL(serverInfo.server_url);
          finalHostname = serverUrl.hostname;
          finalPort = parseInt(serverUrl.port) || (serverUrl.protocol === 'https:' ? 443 : 80);
        } catch {
          return NextResponse.json(
            { error: 'Invalid server URL format' },
            { status: 400 }
          );
        }
      }
    } else {
      // Use provided hostname/port/password (no serverID)
      if (!hostname) {
        return NextResponse.json(
          { error: 'Hostname is required when providedServerId is not provided' },
          { status: 400 }
        );
      }

      if (!password) {
        return NextResponse.json(
          { error: 'Password is required when providedServerId is not provided' },
          { status: 400 }
        );
      }

      finalHostname = hostname;
      finalPort = port;
      finalPassword = password;
    }

    // Step 1: Auto-detect protocol and establish connection
    const { baseUrl, requestOptions } = await detectProtocolAndConnect(finalHostname, finalPort, finalPassword);
    
    const apiSysteminfoEndpoint = '/api/v1/systeminfo';
    const apiBackupsEndpoint = '/api/v1/backups';
    const apiLogBaseEndpoint = '/api/v1/backup';

    // Step 2: Get authentication token (we already validated connection in detectProtocolAndConnect)
    const loginEndpoint = '/api/v1/auth/login';
    let loginResponse;
    try {
      loginResponse = await makeRequest(`${baseUrl}${loginEndpoint}`, {
        ...requestOptions,
        method: 'POST',
        body: JSON.stringify({
          Password: finalPassword,
          RememberMe: true
        })
      });
    } catch (error) {
      console.error('Error during login request:', error instanceof Error ? error.message : String(error));
      throw new Error(`Login request failed: ${String(error)}`);
    }

    if (!loginResponse.ok) {
      console.error('Login failed:', loginResponse.statusText);
      throw new Error(`Login failed: ${loginResponse.statusText}`);
    }

    const loginData = await loginResponse.json() as { AccessToken?: string };
    const authToken = loginData.AccessToken;

    if (!authToken) {
      console.error('No authentication token received');
      throw new Error('No authentication token received');
    }

    // Step 2: Get system info
    let systemInfoResponse;
    try {
      systemInfoResponse = await makeRequest(`${baseUrl}${apiSysteminfoEndpoint}`, {
        ...requestOptions,
        headers: {
          ...requestOptions.headers,
          'Authorization': `Bearer ${authToken}`
        }
      });
    } catch (error) {
      console.error('Error during system info request:', error instanceof Error ? error.message : String(error));
      throw new Error(`System info request failed: ${String(error)}`);
    }

    if (!systemInfoResponse.ok) {
      throw new Error(`Failed to get system info: ${systemInfoResponse.statusText}`);
    }

    const systemInfo: SystemInfo = await systemInfoResponse.json() as SystemInfo;
    receivedSystemInfo = systemInfo;

    const detectedServerName = getDuplicatiMachineNameFromSystemInfo(systemInfo);
    
    // Store server name for error logging
    serverNameForError = detectedServerName;

    let importError: string | undefined;
    if (!detectedServerName) {
      console.error('MachineName is missing from system info');
      console.error('System info structure:', Object.keys(systemInfo));
      importError = 'MachineName is missing from system info';
    }

    // Duplicati 2.4+ lists machine-id in Options with an empty DefaultValue.
    // The configured id is on /api/v1/serversettings as --machine-id.
    const detectedServerId = importError
      ? undefined
      : await resolveDuplicatiMachineId(systemInfo, async () => {
          const settingsResponse = await makeRequest(`${baseUrl}${DUPLICATI_SERVERSETTINGS_ENDPOINT}`, {
            ...requestOptions,
            headers: {
              ...requestOptions.headers,
              'Authorization': `Bearer ${authToken}`
            }
          });
          if (!settingsResponse.ok) {
            throw new Error(`Failed to get server settings: ${settingsResponse.statusText}`);
          }
          return settingsResponse.json();
        });

    // Resolve the effective server id by matching the MachineName against existing
    // servers, falling back to the Duplicati machine-id when no name match exists.
    // This keeps backup history attached to the same server record even if the
    // Duplicati machine-id changes. Names may carry a " (N)" collision suffix
    // (see src/lib/server-name.ts), so candidates are compared without it and a
    // candidate whose id matches the Duplicati machine-id wins; otherwise the
    // most recently created record wins.
    let effectiveServerId: string | undefined;
    let allServers: Array<{
      id: string;
      name: string;
      created_at: string;
    }> = [];
    if (!importError && detectedServerName) {
      allServers = dbOps.getAllServers.all() as Array<{
        id: string;
        name: string;
        created_at: string;
      }>;
      const matchingServers = allServers.filter(
        (server) => stripCollisionSuffix(server.name) === detectedServerName
      );
      const machineIdMatch = detectedServerId
        ? matchingServers.find((server) => server.id === detectedServerId)
        : undefined;
      effectiveServerId = machineIdMatch
        ? machineIdMatch.id
        : matchingServers.length > 0
          ? [...matchingServers].sort((a, b) => b.created_at.localeCompare(a.created_at))[0].id
          : detectedServerId ?? providedServerId;

      if (!effectiveServerId) {
        console.error('Could not determine Duplicati machine-id from systeminfo or serversettings');
        console.error('Available option names:', systemInfo.Options?.map(opt => opt.Name));
        importError = 'Could not determine the Duplicati machine-id. Set Duplicati → Settings → Advanced Options → Machine-id and try again.';
      }
    }

    // When the user asked to download collected JSON, keep fetching even if
    // identity checks fail so the received payload can still be saved.
    if (importError && !downloadJson) {
      throw new Error(importError);
    }

    let serverAlias = '';
    if (effectiveServerId && detectedServerName) {
      // Check if server already exists
      const existingServer = dbOps.getServerById.get(effectiveServerId) as { id: string; name: string; server_url: string; alias: string; note: string; created_at: string } | undefined;
      
      if (existingServer && !serverAllowed(access, effectiveServerId)) {
        return NextResponse.json({ error: 'Server not found' }, { status: 404 });
      }

      if (existingServer) {
        // Server exists - update server_url and password, preserve name, alias and
        // note. The Duplicati MachineName can be the OS hostname (for example a
        // Docker container id), so the last known name is kept; uploads carry the
        // configured --machine-name and are the ones allowed to rename the server.
        dbOps.upsertServer.run({
          id: effectiveServerId,
          name: existingServer.name,
          server_url: baseUrl,
          server_password: encryptData(finalPassword),
          alias: existingServer.alias,  // Preserve existing alias
          note: existingServer.note     // Preserve existing note
        });
      } else {
        // Server doesn't exist - create new server with empty alias and note.
        // Keep servers.name unique when another server already reports the same
        // name (see src/lib/server-name.ts).
        const otherNames = allServers
          .filter((server) => server.id !== effectiveServerId)
          .map((server) => server.name);
        dbOps.upsertServer.run({
          id: effectiveServerId,
          name: getUniqueServerName(detectedServerName, otherNames),
          server_url: baseUrl,
          server_password: encryptData(finalPassword),
          alias: '',
          note: ''
        });
        
        // Log audit event for server creation
        const ipAddress = getClientIpAddress(request);
        const userAgent = request.headers.get('user-agent') || 'unknown';
        await AuditLogger.logServerOperation(
          'server_added',
          authContext.userId,
          authContext.username,
          effectiveServerId,
          {
            serverName: detectedServerName,
            serverUrl: baseUrl,
          },
          ipAddress,
          userAgent
        );
      }
      
      // Get the server information including alias from database
      const serverInfo = dbOps.getServerById.get(effectiveServerId) as { id: string; name: string; server_url: string; alias: string; note: string; created_at: string } | undefined;
      serverAlias = serverInfo?.alias || '';
      
      // Ensure backup settings are complete for all servers and backups
      // This will add default settings for any missing server-backup combinations
      // Ensure backup settings are complete (now handled automatically by getConfigBackupSettings)
      await getConfigBackupSettings();
    }
  
    // Step 3: Get list of backups
    let backupsResponse;
    try {
      backupsResponse = await makeRequest(`${baseUrl}${apiBackupsEndpoint}`, {
        ...requestOptions,
        headers: {
          ...requestOptions.headers,
          'Authorization': `Bearer ${authToken}`
        }
      });
    } catch (error) {
      console.error('Error during backups list request:', error instanceof Error ? error.message : String(error));
      throw new Error(`Backups list request failed: ${String(error)}`);
    }

    if (!backupsResponse.ok) {
      console.error('Failed to get backups list:', backupsResponse.statusText);
      throw new Error(`Failed to get backups list: ${backupsResponse.statusText}`);
    }

    const backups: BackupInfo[] = await backupsResponse.json() as BackupInfo[];
    receivedBackups = backups;
    const backupIds = backups.map((b) => b.Backup.ID);

    if (!backupIds.length) {
      if (importError) {
        throw new Error(importError);
      }
      const emptyResponse: Record<string, unknown> = {
        success: true,
        message: 'No backups found',
        serverName: detectedServerName,
        serverAlias,
        stats: {
          processed: 0,
          skipped: 0,
          errors: 0
        },
        backupSettings: {
          message: 'No backups found'
        }
      };
      const jsonData = buildDownloadPayload();
      if (jsonData) {
        emptyResponse.jsonData = jsonData;
      }
      return NextResponse.json(emptyResponse);
    }

    // Step 4: Process each backup
    let processedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;

    for (const backupId of backupIds) {
      // Parse schedule information and update backup settings
      const backupName = backups.find((b) => b.Backup.ID === backupId)?.Backup.Name;
      if (backupName && effectiveServerId) {
        try {
          // Get schedule information from the backup data
          const backupData = backups.find((b) => b.Backup.ID === backupId);
          if (backupData && backupData.Schedule) {
            const schedule = backupData.Schedule;
            const repeatInterval = schedule.Repeat;
            const allowedWeekDaysString = extractAllowedWeekDaysFromRule(schedule.Rule);
            const scheduleTime = schedule.Time; // Extract the next scheduled run time
            const lastRunTime = schedule.LastRun; // Extract the last successful backup time

            // Convert AllowedWeekDays string to number array
            const allowedWeekDays = parseAllowedWeekDays(allowedWeekDaysString);
            
            // Update backup settings with schedule info including lastRunTime
            await updateBackupSettingsWithSchedule(effectiveServerId, backupName, repeatInterval, allowedWeekDays, scheduleTime, lastRunTime);
          }
        } catch (error) {
          console.error(`Error updating backup settings for ${backupName}:`, error instanceof Error ? error.message : String(error));
        }
      }
      try {
        const logEndpoint = `${apiLogBaseEndpoint}/${backupId}/log?pagesize=999`;
        let logResponse;
        try {
          logResponse = await makeRequest(`${baseUrl}${logEndpoint}`, {
            ...requestOptions,
            headers: {
              ...requestOptions.headers,
              'Authorization': `Bearer ${authToken}`
            }
          });
        } catch (error) {
          console.error(`Error during log request for backup ${backupId}:`, error instanceof Error ? error.message : String(error));
          throw new Error(`Log request for backup ${backupId} failed: ${String(error)}`);
        }

        if (!logResponse.ok) {
          console.error(`Failed to get log for backup ${backupId}:`, logResponse.statusText);
          throw new Error(`Failed to get log for backup ${backupId}: ${logResponse.statusText}`);
        }

        // Increment the received count
        // receivedCount++; // Commented out as it was unused

        const rawLogs = await logResponse.json();

        // Save every log received for download, before any Backup-operation or import checks
        if (downloadJson) {
          collectedJsonData.push({
            backupId: backupId,
            backupName: backups.find((b) => b.Backup.ID === backupId)?.Backup.Name,
            messages: toCollectedLogMessages(rawLogs)
          });
        }

        const logs: LogEntry[] = Array.isArray(rawLogs) ? rawLogs as LogEntry[] : [];
        const backupMessages = logs.filter((log) => {
          try {
            // Parse the Message string into JSON
            const messageObj = JSON.parse(log.Message);
            return messageObj?.MainOperation === 'Backup';
          } catch (error) {
            console.error('Error parsing log message:', error instanceof Error ? error.message : String(error));
            return false;
          }
        });



        for (const log of backupMessages) {
          // Parse the message string into JSON for each log entry, with error handling
          let message;
          try {
            message = JSON.parse(log.Message);
          } catch (parseError) {
            console.error(`Error parsing log.Message for backup ${backupId}:`, log.Message, parseError);
            errorCount++;
            continue;
          }
          const backupDate = new Date(message.BeginTime).toISOString();

          // Check for duplicate
          const backupName = backups.find((b) => b.Backup.ID === backupId)?.Backup.Name;
          if (!backupName || !effectiveServerId) continue;
          
          const isDuplicate = await dbUtils.checkDuplicateBackup({
            server_id: effectiveServerId,
            backup_name: backupName,
            date: backupDate
          });

          if (isDuplicate) {
            skippedCount++;
            continue;
          }

          // Map backup status
          let status = message.ParsedResult;
          if (status === "Success" && message.WarningsActualLength > 0) {
            status = "Warning";
          }

          // Insert backup data
          dbOps.insertBackup.run({
            id: uuidv4(),
            server_id: effectiveServerId,
            backup_name: backupName,
            backup_id: backupId,
            date: backupDate,
            status: status,
            duration_seconds: parseDurationToSeconds(message.Duration),
            size: message.SizeOfExaminedFiles || 0,
            uploaded_size: message.BackendStatistics?.BytesUploaded || 0,
            examined_files: message.ExaminedFiles || 0,
            warnings: message.WarningsActualLength || 0,
            errors: message.ErrorsActualLength || 0,

            // Message arrays stored as JSON blobs
            messages_array: message.Messages ? JSON.stringify(message.Messages) : null,
            warnings_array: message.Warnings ? JSON.stringify(message.Warnings) : null,
            errors_array: message.Errors ? JSON.stringify(message.Errors) : null,
            available_backups: JSON.stringify(extractAvailableBackups(
              message.Messages ? JSON.stringify(message.Messages) : null
            )),

            // Data fields
            deleted_files: message.DeletedFiles || 0,
            deleted_folders: message.DeletedFolders || 0,
            modified_files: message.ModifiedFiles || 0,
            opened_files: message.OpenedFiles || 0,
            added_files: message.AddedFiles || 0,
            size_of_modified_files: message.SizeOfModifiedFiles || 0,
            size_of_added_files: message.SizeOfAddedFiles || 0,
            size_of_examined_files: message.SizeOfExaminedFiles || 0,
            size_of_opened_files: message.SizeOfOpenedFiles || 0,
            not_processed_files: message.NotProcessedFiles || 0,
            added_folders: message.AddedFolders || 0,
            too_large_files: message.TooLargeFiles || 0,
            files_with_error: message.FilesWithError || 0,
            modified_folders: message.ModifiedFolders || 0,
            modified_symlinks: message.ModifiedSymlinks || 0,
            added_symlinks: message.AddedSymlinks || 0,
            deleted_symlinks: message.DeletedSymlinks || 0,
            partial_backup: message.PartialBackup ? 1 : 0,
            dryrun: message.Dryrun ? 1 : 0,
            main_operation: message.MainOperation,
            parsed_result: message.ParsedResult,
            interrupted: message.Interrupted ? 1 : 0,
            version: message.Version,
            begin_time: new Date(message.BeginTime).toISOString(),
            end_time: new Date(message.EndTime).toISOString(),
            warnings_actual_length: message.WarningsActualLength || 0,
            errors_actual_length: message.ErrorsActualLength || 0,
            messages_actual_length: message.MessagesActualLength || 0,

            // BackendStatistics fields
            bytes_downloaded: message.BackendStatistics?.BytesDownloaded || 0,
            known_file_size: message.BackendStatistics?.KnownFileSize || 0,
            last_backup_date: message.BackendStatistics?.LastBackupDate ? new Date(message.BackendStatistics.LastBackupDate).toISOString() : null,
            backup_list_count: message.BackendStatistics?.BackupListCount || 0,
            reported_quota_error: message.BackendStatistics?.ReportedQuotaError ? 1 : 0,
            reported_quota_warning: message.BackendStatistics?.ReportedQuotaWarning ? 1 : 0,
            backend_main_operation: message.BackendStatistics?.MainOperation,
            backend_parsed_result: message.BackendStatistics?.ParsedResult,
            backend_interrupted: message.BackendStatistics?.Interrupted ? 1 : 0,
            backend_version: message.BackendStatistics?.Version,
            backend_begin_time: message.BackendStatistics?.BeginTime ? new Date(message.BackendStatistics.BeginTime).toISOString() : null,
            backend_duration: message.BackendStatistics?.Duration,
            backend_warnings_actual_length: message.BackendStatistics?.WarningsActualLength || 0,
            backend_errors_actual_length: message.BackendStatistics?.ErrorsActualLength || 0
          });

          processedCount++;
        }
      } catch (error) {
        console.error(`Error processing backup ${backupId}:`, error instanceof Error ? error.message : String(error));
        errorCount++;
      }
    }

    if (importError) {
      throw new Error(importError);
    }

    // Recalculate next backup run dates after collecting new backups
    // Clear the cache to ensure fresh data is used for recalculation
    clearRequestCache();
    try {
      await getConfigBackupSettings();
    } catch (error) {
      console.error('Error recalculating next backup run dates:', error instanceof Error ? error.message : String(error));
      // Continue even if recalculation fails
    }

    const responseData: {
      success: boolean;
      serverName: string;
      serverAlias: string;
      stats: {
        processed: number;
        skipped: number;
        errors: number;
      };
      backupSettings: {
        message: string;
      };
      jsonData?: string;
    } = {
      success: true,
      serverName: detectedServerName ?? 'unknown',
      serverAlias: serverAlias,
      stats: {
        processed: processedCount,
        skipped: skippedCount,
        errors: errorCount
      },
      backupSettings: {
        message: 'Backup settings completion handled automatically'
      }
    };

    // Include JSON data if download was requested and any data was received
    const jsonData = buildDownloadPayload();
    if (jsonData) {
      responseData.jsonData = jsonData;
    }

    // Log audit event - determine status based on results
    const ipAddress = getClientIpAddress(request);
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const finalServerId = providedServerId || effectiveServerId || detectedServerName || 'unknown';
    const hasErrors = errorCount > 0;
    const status = hasErrors ? 'error' : 'success';
    
    await AuditLogger.log({
      userId: authContext.userId,
      username: authContext.username,
      action: 'backup_collected',
      category: 'backup',
      targetType: 'backup',
      targetId: finalServerId,
      details: {
        serverName: detectedServerName,
        serverAlias,
        processed: processedCount,
        skipped: skippedCount,
        errors: errorCount,
      },
      ipAddress,
      userAgent,
      status,
      errorMessage: hasErrors ? `Collection completed with ${errorCount} error(s)` : undefined,
    });

    return NextResponse.json(responseData);

  } catch (error) {
    console.error('Error collecting backups:', error instanceof Error ? error.message : String(error));
    
    // Log audit event for collection failure
    const ipAddress = getClientIpAddress(request);
    const userAgent = request.headers.get('user-agent') || 'unknown';
    const errorMessage = error instanceof Error ? error.message : 'Failed to collect backups';
    const finalServerId = providedServerId || 'unknown';
    const finalServerName = serverNameForError || 'unknown';
    
    await AuditLogger.log({
      userId: authContext.userId,
      username: authContext.username,
      action: 'backup_collected',
      category: 'backup',
      targetType: 'backup',
      targetId: finalServerId,
      details: {
        serverName: finalServerName,
        error: errorMessage,
      },
      ipAddress,
      userAgent,
      status: 'error',
      errorMessage,
    });
    
    const errorResponse: Record<string, unknown> = {
      error: errorMessage,
      serverName: serverNameForError
    };
    const jsonData = buildDownloadPayload(errorMessage);
    if (jsonData) {
      errorResponse.jsonData = jsonData;
    }

    return NextResponse.json(
      errorResponse,
      { status: 500 }
    );
  }
})); 