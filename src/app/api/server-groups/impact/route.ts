import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { previewServerGroupChange } from '@/lib/server-groups';

export const POST = withCSRF(requireAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json() as { serverId?: unknown; groupId?: unknown };
    if (typeof body.serverId !== 'string' || body.serverId.length === 0) {
      return NextResponse.json({ error: 'Server is required' }, { status: 400 });
    }
    const groupId = body.groupId === null || body.groupId === '' ? null : body.groupId;
    if (groupId !== null && typeof groupId !== 'string') {
      return NextResponse.json({ error: 'Group is required' }, { status: 400 });
    }
    return NextResponse.json(previewServerGroupChange(body.serverId, groupId));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to preview the group change';
    return NextResponse.json({ error: message }, { status: message === 'Server not found' || message === 'Group not found' ? 404 : 400 });
  }
}));
