import { NextRequest, NextResponse } from 'next/server';
import { getConfigBackupSettings, getOverdueToleranceConfig, getNtfyConfig, getAllServerAddresses, getCronConfig, getNotificationFrequencyConfig, getSMTPConfig, clearRequestCache, getNotificationTemplates } from '@/lib/db-utils';
import type { NtfyConfig, EmailConfig, NotificationTemplate, SupportedTemplateLanguage, DailySummaryPublicStatus, DailySummaryTemplateSet } from '@/lib/types';
import { dbUtils } from '@/lib/db-utils';
import { withCSRF } from '@/lib/csrf-middleware';
import { getDailySummaryPublicStatus } from '@/lib/daily-summary';
import { filterBackupSettings } from '@/lib/server-access';
import { requireServerAccess } from '@/lib/server-access-http';

export const GET = withCSRF(async (request: NextRequest) => {
  try {
    const accessResult = await requireServerAccess(request);
    if (accessResult instanceof NextResponse) {
      return accessResult;
    }
    const { access } = accessResult;
    // Clear request cache to ensure fresh data on each request
    clearRequestCache();
    
    // Fetch all configuration data in parallel
    const [backupSettings, overdueToleranceEnum, ntfyConfig, cronConfig, notificationFrequency, serversBackupNames, smtpConfig, templates, dailySummary] = await Promise.all([
      getConfigBackupSettings(),
      Promise.resolve(getOverdueToleranceConfig()),
      getNtfyConfig(),
      Promise.resolve(getCronConfig()),
      Promise.resolve(getNotificationFrequencyConfig()),
      Promise.resolve(dbUtils.getServersBackupNames(access)),
      Promise.resolve(getSMTPConfig()),
      Promise.resolve(getNotificationTemplates()),
      Promise.resolve(getDailySummaryPublicStatus()),
    ]);

    // Build base response fields
    const base: {
      ntfy: NtfyConfig;
      templates: {
        language: SupportedTemplateLanguage;
        success: NotificationTemplate;
        warning: NotificationTemplate;
        overdueBackup: NotificationTemplate;
        dailySummary: DailySummaryTemplateSet;
      };
      email?: EmailConfig;
      dailySummary?: DailySummaryPublicStatus;
    } = {
      ntfy: ntfyConfig,
      templates,
      dailySummary,
    };

    // Add email configuration if available (without password)
    if (smtpConfig) {
      base.email = {
        host: smtpConfig.host,
        port: smtpConfig.port,
        connectionType: smtpConfig.connectionType,
        username: smtpConfig.username,
        mailto: smtpConfig.mailto,
        senderName: smtpConfig.senderName,
        fromAddress: smtpConfig.fromAddress,
        requireAuth: smtpConfig.requireAuth !== false, // Default to true for backward compatibility
        enabled: true, // SMTP config exists, so email is enabled
        hasPassword: Boolean(smtpConfig.password && smtpConfig.password.trim() !== '')
      };
    }

    // Transform servers data and include expectedBackupDate from settings
    const serversWithBackups = (serversBackupNames as { 
      id: string; 
      server_id: string;
      server_name: string; 
      backup_name: string;
      server_url: string;
      alias: string;
      note: string;
      groupId?: string | null;
      groupName?: string | null;
      hasPassword: boolean;
    }[]).map((server) => {
      const backupKey = `${server.server_id}:${server.backup_name}`;
      const settings = backupSettings[backupKey];
      
      // The time field is already the calculated next expected backup date (lastBackupDate + interval)
      // It's updated automatically in getConfigBackupSettings() when new backups arrive
      const expectedBackupDate = settings?.time;
      const lastBackupDate = settings?.lastBackupDate;
      
      return {
        id: server.server_id,
        name: server.server_name,
        backupName: server.backup_name,
        server_url: server.server_url,
        alias: server.alias,
        note: server.note,
        groupId: server.groupId ?? null,
        groupName: server.groupName ?? null,
        hasPassword: server.hasPassword,
        expectedBackupDate,
        lastBackupDate
      };
    });

    // Return unified configuration object
    const unifiedConfig = {
      ...base,
      overdue_tolerance: overdueToleranceEnum,
      // keep these independent of notification config shape
      backup_settings: filterBackupSettings(access, backupSettings),
      serverAddresses: getAllServerAddresses(access),
      cronConfig: {
        cronExpression: cronConfig.tasks['overdue-backup-check'].cronExpression,
        enabled: cronConfig.tasks['overdue-backup-check'].enabled
      },
      notificationFrequency,
      serversWithBackups
    };

    return NextResponse.json(unifiedConfig, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.error('Error fetching unified configuration:', error);
    return NextResponse.json(
      { error: 'Failed to fetch configuration' },
      { 
        status: 500,
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      }
    );
  }
});
