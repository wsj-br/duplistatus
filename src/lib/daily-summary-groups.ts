import { createHash, randomUUID } from 'crypto';
import { db, dbOps } from '@/lib/db';
import {
  collectDailySummarySnapshot,
  isSmtpConfiguredForSummary,
  renderDailySummaryPayload,
} from '@/lib/daily-summary';
import {
  blockGroupReportRetries,
  claimDelivery,
  ensureGroupDelivery,
  finalizeDeliveryFailure,
  finalizeDeliverySuccess,
  getGroupDeliveryById,
  getLatestGroupDelivery,
  listDeliveryRecipients,
  markDeliveryRecipient,
  parseStoredPayload,
  type DailySummaryDeliveryRecord,
} from '@/lib/daily-summary-ledger';
import { getDailySummaryConfig, getSMTPConfig } from '@/lib/db-utils';
import { AuditLogger } from '@/lib/audit-logger';
import { manualOccurrenceKey, scheduledOccurrenceKey, formatUtcCalendarDate } from '@/lib/daily-summary-schedule';
import { sendEmailNotification } from '@/lib/notifications';
import type { ServerAccess } from '@/lib/server-access';
import { getServerGroup, serverIdsForGroup } from '@/lib/server-groups';
import type { DailySummaryRenderedPayload, DailySummaryTrigger } from '@/lib/types';

const MAILBOX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ReportRow {
  id: string;
  group_id: string;
  enabled: number;
  recipients_json: string;
  last_outcome: string | null;
  last_outcome_detail: string | null;
  last_outcome_at: string | null;
}

export interface GroupSummaryReportView {
  id: string;
  groupId: string;
  groupName: string;
  enabled: boolean;
  recipients: string[];
  serverCount: number;
  lastOutcome: string | null;
  lastOutcomeDetail: string | null;
  lastOutcomeAt: string | null;
}

export interface GroupReportDispatchResult {
  reportId: string;
  groupName: string;
  outcome: 'sent' | 'partial' | 'failed' | 'skipped';
  detail: string;
}

export function parseRecipientList(value: string): string[] {
  const recipients = parseOptionalEmailList(value);
  if (recipients.length === 0) {
    throw new Error('Enter at least one email address');
  }
  return recipients;
}

export function parseOptionalEmailList(value: string): string[] {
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

function readRecipients(value: string): string[] {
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

function fingerprint(serverIds: string[], recipients: string[]): string {
  return createHash('sha256').update(JSON.stringify({
    servers: [...serverIds].sort(),
    recipients: recipients.map((recipient) => recipient.toLowerCase()).sort(),
  })).digest('hex');
}

function viewFromRow(row: ReportRow, includeRecipients: boolean): GroupSummaryReportView | null {
  const group = getServerGroup(row.group_id);
  if (!group) {
    return null;
  }
  return {
    id: row.id,
    groupId: group.id,
    groupName: group.name,
    enabled: row.enabled === 1,
    recipients: includeRecipients ? readRecipients(row.recipients_json) : [],
    serverCount: group.serverCount,
    lastOutcome: row.last_outcome,
    lastOutcomeDetail: includeRecipients ? row.last_outcome_detail : null,
    lastOutcomeAt: row.last_outcome_at,
  };
}

export function listGroupSummaryReports(includeRecipients: boolean): GroupSummaryReportView[] {
  const rows = dbOps.listGroupReports.all() as ReportRow[];
  return rows.flatMap((row) => {
    const view = viewFromRow(row, includeRecipients);
    return view ? [view] : [];
  });
}

export function getGroupSummaryReport(id: string, includeRecipients: boolean): GroupSummaryReportView | null {
  const row = dbOps.getGroupReportById.get(id) as ReportRow | undefined;
  return row ? viewFromRow(row, includeRecipients) : null;
}

function recordOutcome(reportId: string, outcome: string, detail: string): void {
  dbOps.setGroupReportOutcome.run(outcome, detail.slice(0, 500), new Date().toISOString(), reportId);
}

export function createGroupSummaryReport(input: {
  groupId: string;
  enabled: boolean;
  recipientsText: string;
}): GroupSummaryReportView {
  const group = getServerGroup(input.groupId);
  if (!group) {
    throw new Error('Group not found');
  }
  if (dbOps.getGroupReportByGroupId.get(group.id)) {
    throw new Error('This group already has a summary');
  }
  const recipients = parseRecipientList(input.recipientsText);
  const id = randomUUID();
  dbOps.insertGroupReport.run(id, group.id, input.enabled ? 1 : 0, JSON.stringify(recipients));
  return getGroupSummaryReport(id, true)!;
}

export function updateGroupSummaryReport(
  id: string,
  input: { enabled: boolean; recipientsText: string }
): GroupSummaryReportView {
  const current = dbOps.getGroupReportById.get(id) as ReportRow | undefined;
  if (!current) {
    throw new Error('Group summary not found');
  }
  const recipients = parseRecipientList(input.recipientsText);
  const previous = readRecipients(current.recipients_json);
  const sameRecipients = previous.length === recipients.length
    && previous.every((recipient, index) => recipient.toLowerCase() === recipients[index]?.toLowerCase());
  const sameEnabled = (current.enabled === 1) === input.enabled;
  dbOps.updateGroupReport.run(input.enabled ? 1 : 0, JSON.stringify(recipients), id);
  if (!sameRecipients || !sameEnabled) {
    blockGroupReportRetries(db, current.group_id, 'The group summary recipients or enabled state changed');
  }
  return getGroupSummaryReport(id, true)!;
}

export function deleteGroupSummaryReport(id: string): void {
  const current = dbOps.getGroupReportById.get(id) as ReportRow | undefined;
  if (!current) {
    throw new Error('Group summary not found');
  }
  const transaction = db.transaction(() => {
    blockGroupReportRetries(db, current.group_id, 'The group summary was deleted');
    db.prepare('DELETE FROM daily_summary_group_reports WHERE id = ?').run(id);
  });
  transaction();
}

function groupSubject(groupName: string, subject: string): string {
  const safeName = groupName.replace(/[\r\n]/g, ' ').trim();
  return `${safeName} — ${subject}`;
}

async function renderGroupPayload(
  groupName: string,
  serverIds: string[]
): Promise<{ payload: DailySummaryRenderedPayload; jobCount: number }> {
  const access: ServerAccess = { unrestricted: false, serverIds: new Set(serverIds) };
  const snapshot = await collectDailySummarySnapshot(new Date(), access);
  const payload = await renderDailySummaryPayload(snapshot);
  return {
    jobCount: snapshot.jobCount,
    payload: { ...payload, subject: groupSubject(groupName, payload.subject) },
  };
}

async function sendRecipient(
  report: ReportRow,
  groupName: string,
  deliveryId: string,
  recipient: string,
  payload: DailySummaryRenderedPayload
): Promise<boolean> {
  try {
    await sendEmailNotification(payload.subject, payload.emailHtml, payload.emailText, recipient);
    markDeliveryRecipient(db, deliveryId, recipient, 'sent', null);
    try {
      await AuditLogger.logSystem('email_sent', {
        type: 'daily_summary_group',
        channel: 'Group Summary',
        groupId: report.group_id,
        groupName,
        recipientEmail: recipient,
      }, 'success');
    } catch (error) {
      console.error('Failed to audit group summary send:', error instanceof Error ? error.message : String(error));
    }
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    markDeliveryRecipient(db, deliveryId, recipient, 'failed', message.slice(0, 500));
    try {
      await AuditLogger.logSystem('email_failed', {
        type: 'daily_summary_group',
        channel: 'Group Summary',
        groupId: report.group_id,
        groupName,
        recipientEmail: recipient,
        error: message.slice(0, 500),
      }, 'error', message.slice(0, 500));
    } catch (auditError) {
      console.error('Failed to audit group summary failure:', auditError instanceof Error ? auditError.message : String(auditError));
    }
    return false;
  }
}

async function deliverStored(
  report: ReportRow,
  groupName: string,
  delivery: DailySummaryDeliveryRecord,
  payload: DailySummaryRenderedPayload,
  force: boolean
): Promise<GroupReportDispatchResult> {
  const claimed = claimDelivery(
    db,
    delivery.occurrenceKey,
    'email',
    force ? new Date('2999-01-01T00:00:00.000Z') : new Date()
  );
  if (!claimed) {
    const latest = getGroupDeliveryById(db, delivery.id);
    if (latest?.state === 'sent') {
      return { reportId: report.id, groupName, outcome: 'sent', detail: 'Already sent' };
    }
    return { reportId: report.id, groupName, outcome: 'skipped', detail: 'A delivery is already in progress' };
  }
  const recipients = listDeliveryRecipients(db, claimed.id);
  let sent = 0;
  let failed = 0;
  for (const recipient of recipients) {
    if (recipient.state === 'sent') {
      sent += 1;
      continue;
    }
    const ok = await sendRecipient(report, groupName, claimed.id, recipient.recipient, payload);
    if (ok) {
      sent += 1;
    } else {
      failed += 1;
    }
  }
  if (failed === 0) {
    finalizeDeliverySuccess(db, claimed.id);
    const detail = `Sent to ${sent} recipients`;
    recordOutcome(report.id, 'sent', detail);
    return { reportId: report.id, groupName, outcome: 'sent', detail };
  }
  finalizeDeliveryFailure(db, claimed.id, `${failed} recipients failed`);
  const outcome = sent > 0 ? 'partial' : 'failed';
  const detail = sent > 0 ? `${failed} of ${sent + failed} recipients failed` : 'Delivery failed';
  recordOutcome(report.id, outcome, detail);
  return { reportId: report.id, groupName, outcome, detail };
}

async function dispatchReport(
  report: ReportRow,
  trigger: DailySummaryTrigger,
  now: Date,
  occurrenceKey: string
): Promise<GroupReportDispatchResult> {
  const group = getServerGroup(report.group_id);
  if (!group) {
    recordOutcome(report.id, 'skipped', 'The server group no longer exists');
    return { reportId: report.id, groupName: report.group_id, outcome: 'skipped', detail: 'The server group no longer exists' };
  }
  const recipients = readRecipients(report.recipients_json);
  if (recipients.length === 0) {
    recordOutcome(report.id, 'skipped', 'No recipients are saved');
    return { reportId: report.id, groupName: group.name, outcome: 'skipped', detail: 'No recipients are saved' };
  }
  if (!isSmtpConfiguredForSummary(getSMTPConfig())) {
    recordOutcome(report.id, 'failed', 'SMTP is not configured');
    return { reportId: report.id, groupName: group.name, outcome: 'failed', detail: 'SMTP is not configured' };
  }
  const serverIds = serverIdsForGroup(group.id);
  if (serverIds.length === 0) {
    recordOutcome(report.id, 'skipped', 'This group has no servers');
    return { reportId: report.id, groupName: group.name, outcome: 'skipped', detail: 'This group has no servers' };
  }
  const rendered = await renderGroupPayload(group.name, serverIds);
  if (rendered.jobCount === 0) {
    recordOutcome(report.id, 'skipped', 'This group has no backup jobs');
    return { reportId: report.id, groupName: group.name, outcome: 'skipped', detail: 'This group has no backup jobs' };
  }
  const config = getDailySummaryConfig();
  const ensured = ensureGroupDelivery(db, {
    occurrenceKey,
    summaryDate: formatUtcCalendarDate(now),
    timeZone: config.timeZone,
    payload: rendered.payload,
    reportId: report.id,
    groupId: group.id,
    groupName: group.name,
    serverIds,
    fingerprint: fingerprint(serverIds, recipients),
    recipients,
    trigger,
  });
  return deliverStored(report, group.name, ensured.delivery, rendered.payload, trigger === 'manual');
}

export async function dispatchDueGroupReports(now: Date = new Date()): Promise<GroupReportDispatchResult[]> {
  const config = getDailySummaryConfig();
  const summaryDate = formatUtcCalendarDate(now);
  const rows = (dbOps.listGroupReports.all() as ReportRow[]).filter((row) => row.enabled === 1);
  const results: GroupReportDispatchResult[] = [];
  for (const report of rows) {
    try {
      results.push(await dispatchReport(
        report,
        'scheduled',
        now,
        `${scheduledOccurrenceKey(summaryDate, config.utcTime)}:group:${report.id}`
      ));
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      recordOutcome(report.id, 'failed', detail);
      const group = getServerGroup(report.group_id);
      results.push({
        reportId: report.id,
        groupName: group?.name ?? report.group_id,
        outcome: 'failed',
        detail,
      });
    }
  }
  return results;
}

export async function sendGroupSummaryNow(reportId: string): Promise<GroupReportDispatchResult> {
  const report = dbOps.getGroupReportById.get(reportId) as ReportRow | undefined;
  if (!report) {
    throw new Error('Group summary not found');
  }
  if (report.enabled !== 1) {
    throw new Error('Enable the group summary before sending it');
  }
  return dispatchReport(
    report,
    'manual',
    new Date(),
    `${manualOccurrenceKey(randomUUID())}:group:${report.id}`
  );
}

export async function previewGroupSummary(reportId: string): Promise<{
  groupName: string;
  serverCount: number;
  payload: DailySummaryRenderedPayload;
}> {
  const report = dbOps.getGroupReportById.get(reportId) as ReportRow | undefined;
  if (!report) {
    throw new Error('Group summary not found');
  }
  const group = getServerGroup(report.group_id);
  if (!group) {
    throw new Error('Group not found');
  }
  const serverIds = serverIdsForGroup(group.id);
  const rendered = await renderGroupPayload(group.name, serverIds);
  return { groupName: group.name, serverCount: serverIds.length, payload: rendered.payload };
}

export async function retryGroupSummary(reportId: string): Promise<GroupReportDispatchResult> {
  const report = dbOps.getGroupReportById.get(reportId) as ReportRow | undefined;
  if (!report || report.enabled !== 1) {
    throw new Error('Group summary not found');
  }
  const group = getServerGroup(report.group_id);
  if (!group) {
    throw new Error('Group not found');
  }
  const delivery = getLatestGroupDelivery(db, report.id);
  if (!delivery || delivery.state === 'sent' || delivery.retryBlocked) {
    throw new Error('There is no failed delivery to retry');
  }
  const recipients = readRecipients(report.recipients_json);
  const currentFingerprint = fingerprint(serverIdsForGroup(group.id), recipients);
  if (!delivery.audienceFingerprint || delivery.audienceFingerprint !== currentFingerprint) {
    blockGroupReportRetries(db, group.id, 'The group summary changed since this delivery was created');
    throw new Error('Retry stopped because the group or recipients changed');
  }
  const payload = parseStoredPayload(delivery.payloadJson);
  if (!payload) {
    blockGroupReportRetries(db, group.id, 'The stored group summary could not be read');
    throw new Error('The stored summary could not be read');
  }
  return deliverStored(report, group.name, delivery, payload, true);
}
