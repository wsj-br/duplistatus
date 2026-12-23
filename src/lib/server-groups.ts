import { createHash, randomUUID } from 'crypto';
import { db, dbOps } from '@/lib/db';
import { blockGroupReportRetries } from '@/lib/daily-summary-ledger';
import type { ServerAccess } from '@/lib/server-access';

const MAILBOX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseOptionalEmailList(value: string): string[] {
  const parts = value.split(/[,;\n]/).map((part) => part.trim()).filter((part) => part.length > 0);
  const seen = new Set<string>();
  const recipients: string[] = [];
  for (const part of parts) {
    if (!MAILBOX.test(part) || part.length > 254) {
      throw new Error('Enter a valid email address');
    }
    const key = part.toLowerCase();
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    recipients.push(part);
  }
  return recipients;
}

export class ServerGroupError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ServerGroupError';
    this.status = status;
  }
}

export interface ServerGroupRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  serverCount: number;
  notificationRecipients: string[];
}

export interface GroupMembershipImpact {
  usersLosingAccess: string[];
  usersGainingAccess: string[];
  enabledReportNames: string[];
  readKeysLosingAccess: number;
  readKeysGainingAccess: number;
  changesBackupRecipients: boolean;
}

export interface GroupDeleteImpact {
  serverCount: number;
  usersLosingAccess: string[];
  retiresEnabledReport: boolean;
  readKeysRevoked: number;
}

export interface BulkMoveServer {
  serverId: string;
  serverName: string;
  fromGroupId: string | null;
  fromGroupName: string;
}

export interface BulkMovePreview {
  revision: string;
  targetGroupId: string | null;
  targetGroupName: string;
  moves: BulkMoveServer[];
  usersLosingAccess: string[];
  usersGainingAccess: string[];
  enabledReportNames: string[];
  readKeysLosingAccess: number;
  readKeysGainingAccess: number;
}

export interface RosterServer {
  id: string;
  name: string;
  alias: string;
  groupId: string | null;
}

interface GroupRow {
  id: string;
  name: string;
  notification_recipients_json: string;
  created_at: string;
  updated_at: string;
}

interface AssignmentRow {
  id: string;
  name: string;
  alias: string | null;
  group_id: string | null;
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

function readStoredRecipients(value: string | null | undefined): string[] {
  if (!value) {
    return [];
  }
  try {
    const parsed = JSON.parse(value) as unknown;
    if (!Array.isArray(parsed) || parsed.some((item) => typeof item !== 'string')) {
      return [];
    }
    return parsed;
  } catch {
    return [];
  }
}

function mapGroup(row: GroupRow, serverCount: number): ServerGroupRecord {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    serverCount,
    notificationRecipients: readStoredRecipients(row.notification_recipients_json),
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

function groupsContainAServer(): boolean {
  for (const count of serverCounts().values()) {
    if (count > 0) {
      return true;
    }
  }
  return false;
}

const TEMPLATE_SERVER_GROUP_FALLBACK = '-';

function lookupTemplateServerGroupName(serverId: string): string {
  if (!groupsContainAServer()) {
    return '';
  }
  const assignment = dbOps.getServerGroupAssignment.get(serverId) as { group_id: string | null } | undefined;
  if (!assignment?.group_id) {
    return '';
  }
  return getServerGroup(assignment.group_id)?.name.trim() ?? '';
}

/**
 * Group name for notification templates.
 * Returns "-" when no group contains a server, or when this server is ungrouped.
 */
export function templateServerGroupName(serverId: string): string {
  return lookupTemplateServerGroupName(serverId) || TEMPLATE_SERVER_GROUP_FALLBACK;
}

/**
 * Shared group name for a Daily Summary snapshot.
 * Returns "-" unless every listed server belongs to the same named group.
 */
export function templateServerGroupNameForServers(serverIds: readonly string[]): string {
  if (serverIds.length === 0 || !groupsContainAServer()) {
    return TEMPLATE_SERVER_GROUP_FALLBACK;
  }
  let shared: string | null = null;
  const seen = new Set<string>();
  for (const serverId of serverIds) {
    if (seen.has(serverId)) {
      continue;
    }
    seen.add(serverId);
    const name = lookupTemplateServerGroupName(serverId);
    if (name === '') {
      return TEMPLATE_SERVER_GROUP_FALLBACK;
    }
    if (shared === null) {
      shared = name;
    } else if (shared !== name) {
      return TEMPLATE_SERVER_GROUP_FALLBACK;
    }
  }
  return shared ?? TEMPLATE_SERVER_GROUP_FALLBACK;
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
    readKeysRevoked: readKeyCount(id),
  };
}

export function deleteServerGroup(id: string): void {
  const group = getServerGroup(id);
  if (!group) {
    throw new Error('Group not found');
  }
  const transaction = db.transaction(() => {
    blockGroupReportRetries(db, id, 'The server group was deleted');
    dbOps.revokeApiKeysForGroup.run(id);
    db.prepare('UPDATE servers SET group_id = NULL WHERE group_id = ?').run(id);
    db.prepare('UPDATE users SET access_group_id = NULL WHERE access_group_id = ?').run(id);
    db.prepare('DELETE FROM daily_summary_group_reports WHERE group_id = ?').run(id);
    dbOps.deleteServerGroup.run(id);
  });
  transaction();
}

function readKeyCount(groupId: string): number {
  const row = dbOps.countReadKeysByGroup.get(groupId) as { key_count: number };
  return row.key_count;
}

function enabledReadKeyCount(groupId: string): number {
  const row = dbOps.countEnabledReadKeysByGroup.get(groupId) as { key_count: number };
  return row.key_count;
}

function loadAssignments(serverIds: string[]): AssignmentRow[] {
  const unique = [...new Set(serverIds)];
  if (unique.length === 0) {
    throw new ServerGroupError('Choose at least one server', 400);
  }
  return unique.map((serverId) => {
    const row = db.prepare('SELECT id, name, alias, group_id FROM servers WHERE id = ?').get(serverId) as AssignmentRow | undefined;
    if (!row) {
      throw new ServerGroupError('Server not found', 404);
    }
    return row;
  });
}

function membershipRevision(rows: AssignmentRow[]): string {
  const payload = rows
    .map((row) => `${row.id}\t${row.group_id ?? ''}`)
    .sort()
    .join('\n');
  return createHash('sha256').update(payload).digest('hex');
}

function groupLabel(groupId: string | null): string {
  if (!groupId) {
    return 'Ungrouped';
  }
  return getServerGroup(groupId)?.name ?? 'Ungrouped';
}

function assertTargetGroup(targetGroupId: string | null): void {
  if (targetGroupId && !getServerGroup(targetGroupId)) {
    throw new ServerGroupError('Group not found', 404);
  }
}

export function previewBulkServerMove(serverIds: string[], targetGroupId: string | null): BulkMovePreview {
  const rows = loadAssignments(serverIds);
  assertTargetGroup(targetGroupId);
  const moves = rows
    .filter((row) => row.group_id !== targetGroupId)
    .map((row) => ({
      serverId: row.id,
      serverName: row.alias?.trim() ? row.alias.trim() : row.name,
      fromGroupId: row.group_id,
      fromGroupName: groupLabel(row.group_id),
    }));
  const sourceGroupIds = [...new Set(moves.flatMap((move) => move.fromGroupId ? [move.fromGroupId] : []))];
  const usersLosingAccess = [...new Set(sourceGroupIds.flatMap((groupId) => usersForGroup(groupId)))];
  const usersGainingAccess = targetGroupId ? usersForGroup(targetGroupId) : [];
  const enabledReportNames: string[] = [];
  for (const groupId of sourceGroupIds) {
    const group = getServerGroup(groupId);
    const reportName = group ? enabledReportName(groupId, group.name) : null;
    if (reportName) {
      enabledReportNames.push(reportName);
    }
  }
  if (targetGroupId) {
    const target = getServerGroup(targetGroupId);
    const reportName = target ? enabledReportName(targetGroupId, target.name) : null;
    if (reportName && !enabledReportNames.includes(reportName)) {
      enabledReportNames.push(reportName);
    }
  }
  return {
    revision: membershipRevision(rows),
    targetGroupId,
    targetGroupName: groupLabel(targetGroupId),
    moves,
    usersLosingAccess,
    usersGainingAccess,
    enabledReportNames,
    readKeysLosingAccess: sourceGroupIds.reduce((total, groupId) => total + enabledReadKeyCount(groupId), 0),
    readKeysGainingAccess: targetGroupId ? enabledReadKeyCount(targetGroupId) : 0,
  };
}

export function assignServerGroups(serverIds: string[], targetGroupId: string | null, expectedRevision?: string): void {
  const transaction = db.transaction(() => {
    const rows = loadAssignments(serverIds);
    assertTargetGroup(targetGroupId);
    const revision = membershipRevision(rows);
    if (expectedRevision !== undefined && expectedRevision !== revision) {
      throw new ServerGroupError('The server list changed. Review the move again.', 409);
    }
    const moving = rows.filter((row) => row.group_id !== targetGroupId);
    const impactGroups = new Set<string>();
    for (const row of moving) {
      if (row.group_id) {
        impactGroups.add(row.group_id);
      }
      dbOps.setServerGroupId.run(targetGroupId, row.id);
    }
    if (moving.length > 0 && targetGroupId) {
      impactGroups.add(targetGroupId);
    }
    for (const groupId of impactGroups) {
      blockGroupReportRetries(db, groupId, 'Server group membership changed');
    }
  });
  transaction();
}

export function previewServerGroupChange(serverId: string, nextGroupId: string | null): GroupMembershipImpact {
  const preview = previewBulkServerMove([serverId], nextGroupId);
  return {
    usersLosingAccess: preview.usersLosingAccess,
    usersGainingAccess: preview.usersGainingAccess,
    enabledReportNames: preview.enabledReportNames,
    readKeysLosingAccess: preview.readKeysLosingAccess,
    readKeysGainingAccess: preview.readKeysGainingAccess,
    changesBackupRecipients: preview.moves.length > 0,
  };
}

export function assignServerGroup(serverId: string, nextGroupId: string | null): void {
  assignServerGroups([serverId], nextGroupId);
}

export function setGroupNotificationRecipients(id: string, raw: unknown): string[] {
  if (!getServerGroup(id)) {
    throw new ServerGroupError('Group not found', 404);
  }
  if (typeof raw !== 'string') {
    throw new ServerGroupError('Enter email addresses separated by commas', 400);
  }
  let recipients: string[];
  try {
    recipients = parseOptionalEmailList(raw);
  } catch (error) {
    throw new ServerGroupError(error instanceof Error ? error.message : 'Enter a valid email address', 400);
  }
  dbOps.setGroupNotificationRecipients.run(JSON.stringify(recipients), id);
  return recipients;
}

export function notificationRecipientsForServer(serverId: string): string[] {
  const assignment = dbOps.getServerGroupAssignment.get(serverId) as { group_id: string | null } | undefined;
  if (!assignment?.group_id) {
    return [];
  }
  return getServerGroup(assignment.group_id)?.notificationRecipients ?? [];
}

export function listServerGroupRoster(): { groups: ServerGroupRecord[]; servers: RosterServer[] } {
  const servers = dbOps.getAllServers.all() as Array<{ id: string; name: string; alias: string | null; group_id: string | null }>;
  return {
    groups: listServerGroups(),
    servers: servers.map((server) => ({
      id: server.id,
      name: server.name,
      alias: server.alias || '',
      groupId: server.group_id ?? null,
    })),
  };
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
