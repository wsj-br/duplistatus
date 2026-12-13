import type { ServerAccess } from '@/lib/server-access';
import {
  getServerGroup,
  serverIdsForGroup,
  ungroupedServerIds,
} from '@/lib/server-groups';

export interface DashboardGroupScope {
  status: 'all' | 'ungrouped' | 'group' | 'unavailable';
  groupId: string | null;
  groupName: string | null;
}

export function parseDashboardGroupParam(value: string | null | undefined): string | null {
  if (!value || value === 'all') {
    return null;
  }
  return value;
}

export function resolveDashboardGroupScope(
  access: ServerAccess,
  rawGroup: string | null | undefined
): DashboardGroupScope {
  const value = parseDashboardGroupParam(rawGroup);
  if (!value) {
    return { status: 'all', groupId: null, groupName: access.assignedGroupName ?? null };
  }
  if (access.assignedGroupId && value !== access.assignedGroupId) {
    return { status: 'unavailable', groupId: value === 'ungrouped' ? null : value, groupName: null };
  }
  if (value === 'ungrouped') {
    return { status: 'ungrouped', groupId: null, groupName: null };
  }
  const group = getServerGroup(value);
  if (!group) {
    return { status: 'unavailable', groupId: value, groupName: null };
  }
  if (!access.unrestricted && access.assignedGroupId !== group.id) {
    const visible = serverIdsForGroup(group.id).some((serverId) => access.serverIds.has(serverId));
    if (!visible) {
      return { status: 'unavailable', groupId: group.id, groupName: null };
    }
  }
  return { status: 'group', groupId: group.id, groupName: group.name };
}

export function scopeServerIds(access: ServerAccess, scope: DashboardGroupScope): string[] | null {
  if (scope.status === 'unavailable') {
    return [];
  }
  if (scope.status === 'all') {
    return access.unrestricted ? null : [...access.serverIds];
  }
  const ids = scope.status === 'ungrouped'
    ? ungroupedServerIds()
    : scope.groupId
      ? serverIdsForGroup(scope.groupId)
      : [];
  if (access.unrestricted) {
    return ids;
  }
  return ids.filter((id) => access.serverIds.has(id));
}
