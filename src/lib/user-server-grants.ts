import { dbOps } from './db';
import { setUserServerAccess } from './db-utils';

export type UserAccessMode = 'all' | 'servers' | 'group';

export interface UserServerGrant {
  accessAllServers: boolean;
  serverIds: string[];
  accessMode: UserAccessMode;
  accessGroupId: string | null;
}

export function readUserServerGrant(
  userId: string,
  isAdmin: boolean,
  accessAllServersFlag: number,
  accessGroupId: string | null
): UserServerGrant {
  return grantFromList(
    isAdmin,
    accessAllServersFlag,
    isAdmin || accessAllServersFlag !== 0 || accessGroupId
      ? []
      : (dbOps.getUserServerIds.all(userId) as Array<{ server_id: string }>).map((row) => row.server_id),
    accessGroupId
  );
}

export function grantsByUserId(): Map<string, string[]> {
  const rows = dbOps.getAllUserServerAssignments.all() as Array<{ user_id: string; server_id: string }>;
  const grants = new Map<string, string[]>();
  for (const row of rows) {
    const existing = grants.get(row.user_id);
    if (existing) {
      existing.push(row.server_id);
    } else {
      grants.set(row.user_id, [row.server_id]);
    }
  }
  return grants;
}

export function grantFromList(
  isAdmin: boolean,
  accessAllServersFlag: number,
  serverIds: string[],
  accessGroupId: string | null = null
): UserServerGrant {
  if (isAdmin || accessAllServersFlag !== 0) {
    return { accessAllServers: true, serverIds: [], accessMode: 'all', accessGroupId: null };
  }
  if (accessGroupId) {
    return { accessAllServers: false, serverIds: [], accessMode: 'group', accessGroupId };
  }
  return { accessAllServers: false, serverIds, accessMode: 'servers', accessGroupId: null };
}

export function parseServerGrantInput(
  isAdmin: boolean,
  accessAllServers: unknown,
  serverIds: unknown,
  accessMode?: unknown,
  accessGroupId?: unknown
): { grant: UserServerGrant } | { error: string } {
  if (isAdmin) {
    return { grant: { accessAllServers: true, serverIds: [], accessMode: 'all', accessGroupId: null } };
  }

  const mode = accessMode === undefined ? undefined : accessMode;
  if (mode !== undefined && mode !== 'all' && mode !== 'servers' && mode !== 'group') {
    return { error: 'accessMode must be all, servers, or group' };
  }

  const groupId = typeof accessGroupId === 'string' && accessGroupId.trim() !== ''
    ? accessGroupId.trim()
    : null;
  const hasServerList = Array.isArray(serverIds) && serverIds.length > 0;

  if (mode === 'all' || (mode === undefined && accessAllServers !== false && !groupId)) {
    if (mode === 'all' && (hasServerList || groupId)) {
      return { error: 'All-server access cannot include a server list or a group' };
    }
    return { grant: { accessAllServers: true, serverIds: [], accessMode: 'all', accessGroupId: null } };
  }

  if (mode === 'group' || (mode === undefined && groupId && !hasServerList)) {
    if (!groupId) {
      return { error: 'Choose a server group' };
    }
    if (hasServerList) {
      return { error: 'Group access cannot include a separate server list' };
    }
    return { grant: { accessAllServers: false, serverIds: [], accessMode: 'group', accessGroupId: groupId } };
  }

  if (groupId) {
    return { error: 'Selected servers cannot include a group' };
  }
  if (!Array.isArray(serverIds) || serverIds.some((id) => typeof id !== 'string' || id.trim() === '')) {
    return { error: 'serverIds must be an array of server ids' };
  }
  return { grant: { accessAllServers: false, serverIds, accessMode: 'servers', accessGroupId: null } };
}

export function saveUserServerGrant(userId: string, grant: UserServerGrant): void {
  setUserServerAccess(userId, grant);
}
