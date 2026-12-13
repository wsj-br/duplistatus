import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { previewGroupSummary } from '@/lib/daily-summary-groups';

export const POST = withCSRF(requireAdmin(async (request: NextRequest) => {
  try {
    const parts = request.nextUrl.pathname.split('/');
    const id = parts[parts.indexOf('group-reports') + 1] || '';
    const preview = await previewGroupSummary(id);
    return NextResponse.json(preview);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to preview the group summary';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}));
