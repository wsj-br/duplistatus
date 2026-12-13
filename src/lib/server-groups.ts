import { randomUUID } from 'crypto';
import { db, dbOps } from '@/lib/db';
import { blockGroupReportRetries } from '@/lib/daily-summary-ledger';
import type { ServerAccess } from '@/lib/server-access';

export interface ServerGroupRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  serverCount: number;
}

export interface GroupMembershipImpact {
  usersLosingAccess: string[];
  usersGainingAccess: string[];
  enabledReportNames: string[];
}

export interface GroupDeleteImpact {
  serverCount: number;
  usersLosingAccess: string[];
  retiresEnabledReport: boolean;
}

interface GroupRow {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

interface ReportRow {
  id: string;
  group_id: string;
  enabled: number;
  recipients_json: string;
}

const GROUP_NAME_MAX = 80;

export function normalizeGroupName(value: unknown): string {
  if (typeof value !== 'string') {
    throw new Error('Enter a group name');
  }
  const name = value.trim().replace(/\s+/g, ' ');
  if (name.length < 1 || name.length > GROUP_NAME_MAX) {
    throw new Error('Enter a group name of 1 to 80 characters');
  }
  return name;
}

function mapGroup(row: GroupRow, serverCount: number): ServerGroupRecord {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    serverCount,
  };
}

function serverCounts(): Map<string, number> {
  const rows = dbOps.countServersByGroup.all() as Array<{ group_id: string; server_count: number }>;
  return new Map(rows.map((row) => [row.group_id, row.server_count]));
}

export function listServerGroups(): ServerGroupRecord[] {
  const counts = serverCounts();
  const rows = dbOps.listServerGroups.all() as GroupRow[];
  return rows.map((row) => mapGroup(row, counts.get(row.id) ?? 0));
}

export function listVisibleServerGroups(access: ServerAccess): {
  groups: ServerGroupRecord[];
  ungroupedCount: number | null;
} {
  const groups = listServerGroups();
  if (access.unrestricted) {
    return { groups, ungroupedCount: ungroupedServerCount() };
  }
  const visible = groups.flatMap((group) => {
    const count = serverIdsForGroup(group.id).filter((serverId) => access.serverIds.has(serverId)).length;
    if (count === 0 && access.assignedGroupId !== group.id) {
      return [];
    }
    return [{ ...group, serverCount: count }];
  });
  const ungroupedCount = access.assignedGroupId
    ? null
    : ungroupedServerIds().filter((serverId) => access.serverIds.has(serverId)).length;
  return { groups: visible, ungroupedCount };
}

export function getServerGroup(id: string): ServerGroupRecord | null {
  const row = dbOps.getServerGroupById.get(id) as GroupRow | undefined;
  if (!row) {
    return null;
  }
  const counts = serverCounts();
  return mapGroup(row, counts.get(row.id) ?? 0);
}

function assertUniqueName(name: string, ignoreId?: string): void {
  const existing = (dbOps.listServerGroups.all() as GroupRow[])
    .find((row) => row.name.localeCompare(name, undefined, { sensitivity: 'base' }) === 0 && row.id !== ignoreId);
  if (existing) {
    throw new Error('A group with this name already exists');
  }
}

export function createServerGroup(nameInput: unknown): ServerGroupRecord {
  const name = normalizeGroupName(nameInput);
  assertUniqueName(name);
  const id = randomUUID();
  dbOps.insertServerGroup.run(id, name);
  return getServerGroup(id)!;
}

export function renameServerGroup(id: string, nameInput: unknown): ServerGroupRecord {
  const current = getServerGroup(id);
  if (!current) {
    throw new Error('Group not found');
  }
  const name = normalizeGroupName(nameInput);
  assertUniqueName(name, id);
  dbOps.renameServerGroup.run(name, id);
  return getServerGroup(id)!;
}

function usersForGroup(groupId: string): string[] {
  const rows = dbOps.listUsersByAccessGroup.all(groupId) as Array<{ username: string }>;
  return rows.map((row) => row.username);
}

function enabledReportName(groupId: string, groupName: string): string | null {
  const report = dbOps.getGroupReportByGroupId.get(groupId) as ReportRow | undefined;
  return report && report.enabled === 1 ? groupName : null;
}

export function previewGroupDeletion(id: string): GroupDeleteImpact | null {
  const group = getServerGroup(id);
  if (!group) {
    return null;
  }
  return {
    serverCount: group.serverCount,
    usersLosingAccess: usersForGroup(id),
    retiresEnabledReport: enabledReportName(id, group.name) !== null,
  };
}

export function deleteServerGroup(id: string): void {
  const group = getServerGroup(id);
  if (!group) {
    throw new Error('Group not found');
  }
  const transaction = db.transaction(() => {
    blockGroupReportRetries(db, id, 'The server group was deleted');
    db.prepare('UPDATE servers SET group_id = NULL WHERE group_id = ?').run(id);
    db.prepare('UPDATE users SET access_group_id = NULL WHERE access_group_id = ?').run(id);
    db.prepare('DELETE FROM daily_summary_group_reports WHERE group_id = ?').run(id);
    dbOps.deleteServerGroup.run(id);
  });
  transaction();
}

export function previewServerGroupChange(serverId: string, nextGroupId: string | null): GroupMembershipImpact {
  const assignment = dbOps.getServerGroupAssignment.get(serverId) as { id: string; group_id: string | null } | undefined;
  if (!assignment) {
    throw new Error('Server not found');
  }
  const currentGroupId = assignment.group_id;
  if (nextGroupId) {
    const next = getServerGroup(nextGroupId);
    if (!next) {
      throw new Error('Group not found');
    }
  }
  if (currentGroupId === nextGroupId) {
    return { usersLosingAccess: [], usersGainingAccess: [], enabledReportNames: [] };
  }
  const enabledReportNames: string[] = [];
  let usersLosingAccess: string[] = [];
  let usersGainingAccess: string[] = [];
  if (currentGroupId) {
    const current = getServerGroup(currentGroupId);
    usersLosingAccess = usersForGroup(currentGroupId);
    const reportName = current ? enabledReportName(currentGroupId, current.name) : null;
    if (reportName) {
      enabledReportNames.push(reportName);
    }
  }
  if (nextGroupId) {
    const next = getServerGroup(nextGroupId);
    usersGainingAccess = usersForGroup(nextGroupId);
    const reportName = next ? enabledReportName(nextGroupId, next.name) : null;
    if (reportName && !enabledReportNames.includes(reportName)) {
      enabledReportNames.push(reportName);
    }
  }
  return { usersLosingAccess, usersGainingAccess, enabledReportNames };
}

export function assignServerGroup(serverId: string, nextGroupId: string | null): void {
  const impactGroups = new Set<string>();
  const assignment = dbOps.getServerGroupAssignment.get(serverId) as { id: string; group_id: string | null } | undefined;
  if (!assignment) {
    throw new Error('Server not found');
  }
  if (nextGroupId && !getServerGroup(nextGroupId)) {
    throw new Error('Group not found');
  }
  if (assignment.group_id) {
    impactGroups.add(assignment.group_id);
  }
  if (nextGroupId) {
    impactGroups.add(nextGroupId);
  }
  const transaction = db.transaction(() => {
    dbOps.setServerGroupId.run(nextGroupId, serverId);
    for (const groupId of impactGroups) {
      if (groupId !== assignment.group_id && groupId !== nextGroupId) {
        continue;
      }
      if (assignment.group_id !== nextGroupId) {
        blockGroupReportRetries(db, groupId, 'Server group membership changed');
      }
    }
  });
  transaction();
}

export function serverIdsForGroup(groupId: string): string[] {
  const rows = dbOps.listServerIdsByGroup.all(groupId) as Array<{ id: string }>;
  return rows.map((row) => row.id);
}

export function ungroupedServerIds(): string[] {
  const rows = dbOps.listUngroupedServerIds.all() as Array<{ id: string }>;
  return rows.map((row) => row.id);
}

export function ungroupedServerCount(): number {
  const row = dbOps.countUngroupedServers.get() as { server_count: number };
  return row.server_count;
}

export interface MergeGroupResolution {
  groupId: string | null;
}

export function resolveMergeGroup(serverIds: string[]): MergeGroupResolution {
  const groupIds = new Set<string>();
  for (const serverId of serverIds) {
    const assignment = dbOps.getServerGroupAssignment.get(serverId) as { group_id: string | null } | undefined;
    if (assignment?.group_id) {
      groupIds.add(assignment.group_id);
    }
  }
  if (groupIds.size > 1) {
    throw new Error('These servers belong to different groups. Move them into the same group, or remove them from their groups, before merging.');
  }
  return { groupId: [...groupIds][0] ?? null };
}
