import { NextRequest, NextResponse } from 'next/server';
import { dbUtils } from '@/lib/db-utils';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireServerAccess } from '@/lib/server-access-http';
import type { ChartDataPoint } from '@/lib/types';
import { resolveDashboardGroupScope, scopeServerIds } from '@/lib/dashboard-group-scope';

function sumChartPoints(points: ChartDataPoint[]): ChartDataPoint[] {
  const byDate = new Map<string, ChartDataPoint>();
  for (const point of points) {
    const existing = byDate.get(point.date);
    if (!existing) {
      byDate.set(point.date, { ...point });
      continue;
    }
    existing.uploadedSize += Number(point.uploadedSize) || 0;
    existing.duration += Number(point.duration) || 0;
    existing.fileCount += Number(point.fileCount) || 0;
    existing.fileSize += Number(point.fileSize) || 0;
    existing.storageSize += Number(point.storageSize) || 0;
    existing.backupVersions += Number(point.backupVersions) || 0;
  }
  return [...byDate.values()];
}

export const GET = withCSRF(async (request: NextRequest) => {
  try {
    const accessResult = await requireServerAccess(request);
    if (accessResult instanceof NextResponse) {
      return accessResult;
    }
    const { access } = accessResult;
    const searchParams = request.nextUrl.searchParams;
    const startDateParam = searchParams.get('startDate');
    const endDateParam = searchParams.get('endDate');

    // Use time range filtering; default to the widest dashboard range (3 months) when no range is provided
    const startDate = startDateParam ? new Date(startDateParam) : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    const endDate = endDateParam ? new Date(endDateParam) : new Date();

    // Validate dates
    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return NextResponse.json({ error: 'Invalid date parameters' }, { status: 400 });
    }

    const groupScope = resolveDashboardGroupScope(access, searchParams.get('group'));
    const scopedIds = scopeServerIds(access, groupScope);
    if (groupScope.status === 'unavailable' || scopedIds?.length === 0) {
      return NextResponse.json([]);
    }
    if (scopedIds) {
      const points: ChartDataPoint[] = [];
      for (const serverId of scopedIds) {
        points.push(...await dbUtils.getServerChartDataWithTimeRange(serverId, startDate, endDate));
      }
      return NextResponse.json(sumChartPoints(points));
    }
    if (!access.unrestricted) {
      const points: ChartDataPoint[] = [];
      for (const serverId of access.serverIds) {
        points.push(...await dbUtils.getServerChartDataWithTimeRange(serverId, startDate, endDate));
      }
      return NextResponse.json(sumChartPoints(points));
    }
    const chartData = await dbUtils.getAggregatedChartDataWithTimeRange(startDate, endDate);
    return NextResponse.json(chartData);
  } catch (error) {
    console.error('Error fetching aggregated chart data:', error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: 'Failed to fetch chart data' }, { status: 500 });
  }
});
