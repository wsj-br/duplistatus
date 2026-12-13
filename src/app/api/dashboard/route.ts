import { NextRequest, NextResponse } from 'next/server';
import { getServersSummary, getOverallSummaryFromServers, clearRequestCache, invalidateDataCache } from '@/lib/db-utils';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireServerAccess } from '@/lib/server-access-http';
import { resolveDashboardGroupScope } from '@/lib/dashboard-group-scope';

// Force dynamic rendering and disable all caching in production
export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const fetchCache = 'force-no-store';

export const GET = withCSRF(async (request: NextRequest) => {
  try {
    const accessResult = await requireServerAccess(request);
    if (accessResult instanceof NextResponse) {
      return accessResult;
    }
    const { access } = accessResult;
    const groupScope = resolveDashboardGroupScope(access, request.nextUrl.searchParams.get('group'));
    // Clear and invalidate all caches to ensure fresh data on each request
    // This is especially important in production mode where module-level cache might persist
    invalidateDataCache();
    clearRequestCache();
    
    // Fetch dashboard data efficiently - get serversSummary first, then use it for overallSummary
    const serversSummary = groupScope.status === 'unavailable'
      ? []
      : await Promise.resolve(getServersSummary(access, {
          kind: groupScope.status === 'group' ? 'group' : groupScope.status,
          groupId: groupScope.groupId ?? undefined,
        }));
    const overallSummary = await Promise.resolve(getOverallSummaryFromServers(serversSummary));

    // Validate that we got valid data
    if (!serversSummary || !overallSummary) {
      throw new Error('Invalid data received from database functions');
    }

    // Get the latest backup date across all servers for secondsSinceLastBackup calculation
    let latestBackup: { last_backup_date: string | null } | null = null;
    try {
      if (!access.unrestricted || groupScope.status !== 'all') {
        let latestIso: string | null = null;
        for (const server of serversSummary as Array<{ lastBackupDate?: string }>) {
          const candidate = server.lastBackupDate;
          if (candidate && candidate !== 'N/A' && (!latestIso || candidate > latestIso)) {
            latestIso = candidate;
          }
        }
        latestBackup = { last_backup_date: latestIso };
      } else {
        const { dbUtils } = await import('@/lib/db-utils');
        latestBackup = dbUtils.getLatestBackupDate() as { last_backup_date: string | null };
      }
    } catch (error) {
      console.error('Error getting latest backup date:', error instanceof Error ? error.message : String(error));
      latestBackup = null;
    }
        
    // Calculate the time difference in seconds
    const lastBackupDate = latestBackup?.last_backup_date ? new Date(latestBackup.last_backup_date) : null;
    const now = new Date();
    const secondsSinceLastBackup = lastBackupDate ? Math.floor((now.getTime() - lastBackupDate.getTime()) / 1000) : null;

    // Enhance overall summary with secondsSinceLastBackup
    const enhancedOverallSummary = {
      ...overallSummary,
      secondsSinceLastBackup
    };

    const response = {
      serversSummary,
      overallSummary: enhancedOverallSummary,
      groupScope,
    };

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error instanceof Error ? error.message : String(error));
    return NextResponse.json(
      { error: 'Failed to fetch dashboard data' },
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
