import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { deleteGroupSummaryReport, updateGroupSummaryReport } from '@/lib/daily-summary-groups';

function reportId(request: NextRequest): string {
  const parts = request.nextUrl.pathname.split('/');
  return parts[parts.indexOf('group-reports') + 1] || '';
}

export const PATCH = withCSRF(requireAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json() as { enabled?: unknown; recipients?: unknown };
    if (typeof body.recipients !== 'string') {
      return NextResponse.json({ error: 'Recipients are required' }, { status: 400 });
    }
    const report = updateGroupSummaryReport(reportId(request), {
      enabled: body.enabled === true,
      recipientsText: body.recipients,
    });
    return NextResponse.json(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save the group summary';
    return NextResponse.json({ error: message }, { status: message === 'Group summary not found' ? 404 : 400 });
  }
}));

export const DELETE = withCSRF(requireAdmin(async (request: NextRequest) => {
  try {
    deleteGroupSummaryReport(reportId(request));
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete the group summary';
    return NextResponse.json({ error: message }, { status: message === 'Group summary not found' ? 404 : 400 });
  }
}));
