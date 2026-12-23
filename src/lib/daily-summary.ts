import { randomUUID } from 'crypto';
import type {
  BackupStatus,
  DailySummaryChannel,
  DailySummaryChannelPublicStatus,
  DailySummaryConfig,
  DailySummaryJobRow,
  DailySummaryPublicStatus,
  DailySummaryRenderedPayload,
  DailySummarySnapshot,
  DailySummaryTemplateSet,
  DailySummaryTrigger,
  SMTPConfig,
} from '@/lib/types';
import { db, dbOps, formatDurationFromSeconds } from '@/lib/db';
import {
  getConfigOverdueTolerance,
  getCronConfig,
  getDailySummaryConfig,
  getNotificationTemplates,
  getRawBackupSettingsMap,
  getSMTPConfig,
} from '@/lib/db-utils';
import type { ServerAccess } from '@/lib/server-access';
import { filterBackupSettings } from '@/lib/server-access';
import { templateServerGroupNameForServers } from '@/lib/server-groups';
import {
  buildDailySummarySnapshot,
  isProblemJob,
  type SummaryLatestResultRow,
  type SummaryServerRow,
} from '@/lib/daily-summary-aggregate';
import {
  findNextOccurrence,
  formatLocalCalendarDate,
  formatUtcCalendarDate,
  manualOccurrenceKey,
  scheduledOccurrenceKey,
} from '@/lib/daily-summary-schedule';
import {
  claimDelivery,
  ensureDeliveryRows,
  finalizeDeliveryFailure,
  finalizeDeliverySuccess,
  getFailedRetryableDeliveries,
  getLatestDeliveriesByChannel,
  getLatestSuccessAt,
  parseStoredPayload,
  pruneOldDeliveries,
  type DailySummaryDeliveryRecord,
} from '@/lib/daily-summary-ledger';
import {
  htmlTable,
  renderMarkdownEmail,
  escapeHtmlText,
  textTable,
} from '@/lib/notification-template-renderer';
import {
  EMAIL_HTML_MAX_BYTES,
  utf8ByteLength,
  validateDailySummaryTemplateSet,
} from '@/lib/notification-template-validation';
import {
  getDuplistatusPublicUrl,
  isDuplistatusPublicUrlEnvOverrideActive,
} from '@/lib/duplistatus-public-url';
import { formatDateTime } from '@/lib/date-format';
import { formatBytes, formatInteger } from '@/lib/number-format';
import { getServerI18nForLanguage } from '@/lib/i18n-server';
import { sendEmailNotification } from '@/lib/notifications';
import { SOURCE_LOCALE } from '@/lib/locales';
import { AuditLogger } from '@/lib/audit-logger';

export const DAILY_SUMMARY_TRANSPORT_TIMEOUT_MS = 45 * 1000;

let dispatchInProgress = false;

export function isSmtpConfiguredForSummary(config: SMTPConfig | null): boolean {
  return Boolean(
    config
    && config.host?.trim()
    && Number(config.port) > 0
    && typeof config.mailto === 'string'
    && config.mailto.includes('@')
  );
}

export function getCronServiceBaseUrl(): string {
  if (process.env.CRON_SERVICE_URL) {
    return process.env.CRON_SERVICE_URL.replace(/\/$/, '');
  }
  const cronConfig = getCronConfig();
  return `http://127.0.0.1:${cronConfig.port}`;
}

export function cronServiceHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const secret = process.env.CRON_SERVICE_SECRET;
  if (secret) {
    headers['X-Cron-Service-Secret'] = secret;
  }
  return headers;
}

export async function reloadCronServiceConfiguration(): Promise<void> {
  const response = await fetch(`${getCronServiceBaseUrl()}/reload-config`, {
    method: 'POST',
    headers: cronServiceHeaders(),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`Cron configuration reload failed (${response.status})`);
  }
}


function jobDisplayName(job: DailySummaryJobRow): string {
  const alias = job.serverAlias.trim();
  return alias.length > 0 ? alias : job.serverName;
}

const BACKUP_STATUS_EMOJI: Record<BackupStatus, string> = {
  Success: '✅',
  Warning: '⚠️',
  Error: '🛑',
  Fatal: '💀',
  Unknown: '❓',
};

function emojiPrefixed(emoji: string, text: string): string {
  return `${emoji} ${text}`;
}

function statusLabel(job: DailySummaryJobRow, t: (key: string) => string): string {
  if (!job.hasReport || job.lastBackupStatus === null) {
    return t('No report received');
  }
  return t(job.lastBackupStatus);
}

function statusLabelWithEmoji(job: DailySummaryJobRow, t: (key: string) => string): string {
  const label = statusLabel(job, t);
  if (!job.hasReport || job.lastBackupStatus === null) {
    return emojiPrefixed('❓', label);
  }
  const emoji = BACKUP_STATUS_EMOJI[job.lastBackupStatus] ?? '❓';
  return emojiPrefixed(emoji, label);
}

function overdueCell(isOverdue: boolean, t: (key: string) => string): string {
  return isOverdue ? emojiPrefixed('🕑', t('Yes')) : '—';
}

function duplistatusLinkBlock(url: string | null, linkLabel: string): string {
  if (!url) {
    return '';
  }
  return `<p>🔗 <a href="${escapeHtmlText(url)}" target="_blank" rel="noopener noreferrer">${escapeHtmlText(linkLabel)}</a></p>`;
}

async function snapshotPlaceholderValues(
  snapshot: DailySummarySnapshot,
  locale: string,
  options: { omitHealthyAllJobs?: boolean } = {},
): Promise<Record<string, string>> {
  const i18n = await getServerI18nForLanguage(locale);
  const t = (key: string) => i18n.t(key);
  const headers = [
    t('Server'),
    t('Backup'),
    t('Overdue'),
    t('Last status'),
    t('Last result'),
    t('Duration'),
    t('Warnings'),
    t('Errors'),
    t('Uploaded'),
  ];

  const toRow = (job: DailySummaryJobRow): string[] => [
    jobDisplayName(job),
    job.backupName,
    overdueCell(job.isOverdue, t),
    statusLabelWithEmoji(job, t),
    job.lastBackupDate ? formatDateTime(job.lastBackupDate, locale, snapshot.timeZone) : t('No report received'),
    job.durationSeconds === null ? '—' : formatDurationFromSeconds(job.durationSeconds),
    formatInteger(job.warnings, locale),
    formatInteger(job.errors, locale),
    formatBytes(job.uploadedSize, locale),
  ];

  const problemJobs = snapshot.jobs.filter(isProblemJob);
  let allJobs = snapshot.jobs;
  if (options.omitHealthyAllJobs) {
    allJobs = problemJobs;
  }

  const problemRows = problemJobs.map(toRow);
  const allRows = allJobs.map(toRow);

  let problemTableHtml = htmlTable(headers, problemRows);
  let problemTableText = textTable(headers, problemRows);
  if (snapshot.jobCount === 0) {
    problemTableHtml = `<p>${i18n.t('No backup jobs are known')}</p>`;
    problemTableText = i18n.t('No backup jobs are known');
  } else if (problemJobs.length === 0) {
    problemTableHtml = `<p>${i18n.t('No jobs currently require attention')}</p>`;
    problemTableText = i18n.t('No jobs currently require attention');
  }

  return {
    summary_date: snapshot.summaryDate,
    generated_at: formatDateTime(snapshot.generatedAt, locale, snapshot.timeZone),
    time_zone: snapshot.timeZone,
    server_group: templateServerGroupNameForServers(snapshot.jobs.map((job) => job.serverId)),
    server_count: formatInteger(snapshot.serverCount, locale),
    job_count: formatInteger(snapshot.jobCount, locale),
    success_count: formatInteger(snapshot.successCount, locale),
    warning_count: formatInteger(snapshot.warningCount, locale),
    error_count: formatInteger(snapshot.errorCount, locale),
    fatal_count: formatInteger(snapshot.fatalCount, locale),
    unknown_count: formatInteger(snapshot.unknownCount, locale),
    no_report_count: formatInteger(snapshot.noReportCount, locale),
    overdue_count: formatInteger(snapshot.overdueCount, locale),
    latest_uploaded_size: formatBytes(snapshot.latestUploadedSize, locale),
    latest_source_size: formatBytes(snapshot.latestSourceSize, locale),
    latest_storage_size: formatBytes(snapshot.latestStorageSize, locale),
    latest_file_count: formatInteger(snapshot.latestFileCount, locale),
    total_warnings: formatInteger(snapshot.totalWarnings, locale),
    total_errors: formatInteger(snapshot.totalErrors, locale),
    omitted_job_count: formatInteger(snapshot.omittedJobCount, locale),
    problem_table: problemTableHtml,
    all_jobs_table: snapshot.jobCount === 0
      ? `<p>${i18n.t('No backup jobs are known')}</p>`
      : htmlTable(headers, allRows),
    problem_table_text: problemTableText,
    all_jobs_table_text: snapshot.jobCount === 0
      ? i18n.t('No backup jobs are known')
      : textTable(headers, allRows),
    duplistatus_url: getDuplistatusPublicUrl() ?? '',
    duplistatus_link: duplistatusLinkBlock(getDuplistatusPublicUrl(), i18n.t('Open duplistatus dashboard')),
  };
}

export async function collectDailySummarySnapshot(
  generatedAt: Date = new Date(),
  access?: ServerAccess
): Promise<DailySummarySnapshot> {
  const config = getDailySummaryConfig();
  const allServers = dbOps.getAllServers.all() as SummaryServerRow[];
  const servers = !access || access.unrestricted
    ? allServers
    : allServers.filter((server) => access.serverIds.has(server.id));
  const allLatestResults = dbOps.getLatestBackupResultsForSummary.all() as SummaryLatestResultRow[];
  const latestResults = !access || access.unrestricted
    ? allLatestResults
    : allLatestResults.filter((row) => access.serverIds.has(row.server_id));
  const backupSettings = filterBackupSettings(access ?? { unrestricted: true, serverIds: new Set() }, getRawBackupSettingsMap());
  const overdueToleranceMinutes = getConfigOverdueTolerance();
  return buildDailySummarySnapshot({
    generatedAt,
    timeZone: config.timeZone,
    servers,
    latestResults,
    backupSettings,
    overdueToleranceMinutes,
  });
}

export async function renderDailySummaryPayload(
  snapshot: DailySummarySnapshot,
  locale: string = SOURCE_LOCALE,
  templatesOverride?: DailySummaryTemplateSet,
): Promise<DailySummaryRenderedPayload> {
  const templates = getNotificationTemplates();
  const dailySummary = templatesOverride ?? templates.dailySummary;
  validateDailySummaryTemplateSet(dailySummary);

  let working: DailySummarySnapshot = { ...snapshot };
  let values = await snapshotPlaceholderValues(working, locale);
  let email = renderMarkdownEmail(dailySummary.email.title, dailySummary.email.message, {
    ...values,
    problem_table: values.problem_table,
    all_jobs_table: values.all_jobs_table,
    duplistatus_link: values.duplistatus_link,
  });

  if (utf8ByteLength(email.html) > EMAIL_HTML_MAX_BYTES) {
    const omitted = snapshot.jobs.length - snapshot.jobs.filter(isProblemJob).length;
    working = { ...snapshot, omittedJobCount: omitted };
    values = await snapshotPlaceholderValues(working, locale, { omitHealthyAllJobs: true });
    email = renderMarkdownEmail(dailySummary.email.title, dailySummary.email.message, values);
  }

  return {
    subject: email.subject,
    emailHtml: email.html,
    emailText: email.text,
  };
}

async function sendChannel(
  channel: DailySummaryChannel,
  payload: DailySummaryRenderedPayload,
  toEmail?: string
): Promise<void> {
  switch (channel) {
    case 'email':
      await sendEmailNotification(payload.subject, payload.emailHtml, payload.emailText, toEmail);
      return;
    case 'ntfy':
      return;
    default: {
      const exhaustive: never = channel;
      throw new Error(`Unhandled channel: ${String(exhaustive)}`);
    }
  }
}

export function resolveDailySummaryEmailRecipient(
  summaryConfig: DailySummaryConfig,
  smtp: SMTPConfig | null
): string | undefined {
  const override = (summaryConfig.smtpRecipient ?? '').trim();
  if (override.length > 0) {
    return override;
  }
  const mailto = smtp?.mailto?.trim();
  return mailto && mailto.length > 0 ? mailto : undefined;
}

function channelsForConfig(_config: DailySummaryConfig): DailySummaryChannel[] {
  return ['email'];
}

async function deliverClaimed(
  record: DailySummaryDeliveryRecord,
  payload: DailySummaryRenderedPayload,
  toEmail?: string
): Promise<void> {
  try {
    await sendChannel(record.channel, payload, toEmail);
    finalizeDeliverySuccess(db, record.id);
  } catch (error) {
    finalizeDeliveryFailure(db, record.id, error instanceof Error ? error.message : String(error));
    throw error;
  }
}

export interface DispatchResult {
  occurrenceKey: string | null;
  attempted: DailySummaryChannel[];
  succeeded: DailySummaryChannel[];
  failed: Array<{ channel: DailySummaryChannel; error: string }>;
  skippedReason?: string;
}

async function dispatchOccurrence(input: {
  config: DailySummaryConfig;
  occurrenceKey: string;
  summaryDate: string;
  trigger: DailySummaryTrigger;
  snapshot?: DailySummarySnapshot;
  payload?: DailySummaryRenderedPayload;
}): Promise<DispatchResult> {
  const smtp = getSMTPConfig();
  if (!isSmtpConfiguredForSummary(smtp)) {
    return { occurrenceKey: input.occurrenceKey, attempted: [], succeeded: [], failed: [], skippedReason: 'smtp_not_configured' };
  }
  const toEmail = resolveDailySummaryEmailRecipient(input.config, smtp);

  const locale = getNotificationTemplates().language || SOURCE_LOCALE;
  const snapshot = input.snapshot ?? await collectDailySummarySnapshot();
  const payload = input.payload ?? await renderDailySummaryPayload(snapshot, locale);
  const channels = channelsForConfig(input.config);
  ensureDeliveryRows(db, {
    occurrenceKey: input.occurrenceKey,
    channels,
    trigger: input.trigger,
    summaryDate: input.summaryDate,
    timeZone: input.config.timeZone,
    payload,
  });

  const attempted: DailySummaryChannel[] = [];
  const succeeded: DailySummaryChannel[] = [];
  const failed: Array<{ channel: DailySummaryChannel; error: string }> = [];

  for (const channel of channels) {
    const claimed = claimDelivery(db, input.occurrenceKey, channel);
    if (!claimed) {
      continue;
    }
    attempted.push(channel);
    const stored = parseStoredPayload(claimed.payloadJson) ?? payload;
    try {
      await deliverClaimed(claimed, stored, toEmail);
      succeeded.push(channel);
    } catch (error) {
      failed.push({ channel, error: error instanceof Error ? error.message : String(error) });
    }
  }

  const result: DispatchResult = { occurrenceKey: input.occurrenceKey, attempted, succeeded, failed };
  await logDailySummaryDispatch(result, input.trigger);
  return result;
}

async function logDailySummaryDispatch(result: DispatchResult, trigger: DailySummaryTrigger): Promise<void> {
  if (result.attempted.length === 0) {
    return;
  }
  try {
    await AuditLogger.logSystem(
      'daily_summary_sent',
      {
        trigger,
        occurrenceKey: result.occurrenceKey,
        succeeded: result.succeeded,
        failed: result.failed,
      },
      result.failed.length === 0 ? 'success' : 'error',
      result.failed[0]?.error
    );
  } catch (error) {
    console.error(
      'Failed to log daily summary send to audit log:',
      error instanceof Error ? error.message : String(error)
    );
  }
}

export async function dispatchScheduledDailySummary(now: Date = new Date()): Promise<DispatchResult> {
  if (dispatchInProgress) {
    return { occurrenceKey: null, attempted: [], succeeded: [], failed: [], skippedReason: 'in_progress' };
  }
  dispatchInProgress = true;
  try {
    pruneOldDeliveries(db);
    const config = getDailySummaryConfig();
    if (!config.enabled) {
      return { occurrenceKey: null, attempted: [], succeeded: [], failed: [], skippedReason: 'disabled' };
    }
    const summaryDate = formatUtcCalendarDate(now);
    return dispatchOccurrence({
      config,
      occurrenceKey: scheduledOccurrenceKey(summaryDate, config.utcTime),
      summaryDate,
      trigger: 'scheduled',
    });
  } finally {
    dispatchInProgress = false;
  }
}

export async function sendDailySummaryNow(): Promise<DispatchResult> {
  const config = getDailySummaryConfig();
  if (!config.enabled) {
    throw new Error('Daily summary mode is not enabled');
  }
  const now = new Date();
  return dispatchOccurrence({
    config,
    occurrenceKey: manualOccurrenceKey(randomUUID()),
    summaryDate: formatLocalCalendarDate(now, config.timeZone),
    trigger: 'manual',
  });
}

export async function retryFailedDailySummary(occurrenceKey?: string): Promise<DispatchResult> {
  const config = getDailySummaryConfig();
  const failed = getFailedRetryableDeliveries(db, occurrenceKey);
  if (failed.length === 0) {
    return { occurrenceKey: occurrenceKey ?? null, attempted: [], succeeded: [], failed: [], skippedReason: 'nothing_to_retry' };
  }
  const target = failed.find((record) => record.channel === 'email') ?? failed[0];
  return dispatchOccurrence({
    config,
    occurrenceKey: target.occurrenceKey,
    summaryDate: target.summaryDate,
    trigger: 'retry',
    payload: parseStoredPayload(target.payloadJson) ?? undefined,
  });
}

export async function previewDailySummary(access?: ServerAccess): Promise<{
  snapshot: DailySummarySnapshot;
  payload: DailySummaryRenderedPayload;
}> {
  const snapshot = await collectDailySummarySnapshot(new Date(), access);
  const locale = getNotificationTemplates().language || SOURCE_LOCALE;
  const payload = await renderDailySummaryPayload(snapshot, locale);
  return { snapshot, payload };
}

function publicChannelStatus(
  enabled: boolean,
  record: DailySummaryDeliveryRecord | null,
  lastSuccessAt: string | null
): DailySummaryChannelPublicStatus {
  if (!enabled) {
    return {
      enabled: false,
      state: 'idle',
      lastAttemptAt: null,
      lastSuccessAt: null,
      lastError: null,
      nextRetryAt: null,
      occurrenceKey: null,
    };
  }
  if (!record) {
    return {
      enabled: true,
      state: 'idle',
      lastAttemptAt: null,
      lastSuccessAt,
      lastError: null,
      nextRetryAt: null,
      occurrenceKey: null,
    };
  }
  return {
    enabled: true,
    state: record.state,
    lastAttemptAt: record.updatedAt,
    lastSuccessAt,
    lastError: record.error,
    nextRetryAt: record.nextRetryAt,
    occurrenceKey: record.occurrenceKey,
  };
}

export function getDailySummaryPublicStatus(): DailySummaryPublicStatus {
  const config = getDailySummaryConfig();
  const next = findNextOccurrence(config);
  const latest = getLatestDeliveriesByChannel(db);
  const lastEmailSuccessAt = getLatestSuccessAt(db, 'email');
  return {
    enabled: config.enabled,
    utcTime: config.utcTime,
    timeZone: config.timeZone,
    publicUrl: config.publicUrl,
    publicUrlEffective: getDuplistatusPublicUrl(),
    publicUrlEnvOverride: isDuplistatusPublicUrlEnvOverrideActive(),
    smtpRecipient: config.smtpRecipient ?? '',
    nextOccurrenceIso: next ? next.toISOString() : null,
    emailConfigured: isSmtpConfiguredForSummary(getSMTPConfig()),
    channel: publicChannelStatus(true, latest.email, lastEmailSuccessAt),
  };
}

export function publicSnapshotForPreview(snapshot: DailySummarySnapshot): DailySummarySnapshot {
  return snapshot;
}
