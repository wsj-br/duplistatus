import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { createGroupSummaryReport, listGroupSummaryReports } from '@/lib/daily-summary-groups';

export const GET = withCSRF(requireAdmin(async () => {
  return NextResponse.json({ groupReports: listGroupSummaryReports(true) });
}));

export const POST = withCSRF(requireAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json() as { groupId?: unknown; enabled?: unknown; recipients?: unknown };
    if (typeof body.groupId !== 'string' || typeof body.recipients !== 'string') {
      return NextResponse.json({ error: 'Group and recipients are required' }, { status: 400 });
    }
    const report = createGroupSummaryReport({
      groupId: body.groupId,
      enabled: body.enabled === true,
      recipientsText: body.recipients,
    });
    return NextResponse.json(report);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to save the group summary';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}));
