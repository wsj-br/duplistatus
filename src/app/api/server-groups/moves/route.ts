import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { AuditLogger } from '@/lib/audit-logger';
import { getClientIpAddress } from '@/lib/ip-utils';
import { assignServerGroups, ServerGroupError } from '@/lib/server-groups';

export const POST = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  try {
    const body = await request.json() as { serverIds?: unknown; groupId?: unknown; revision?: unknown };
    if (!Array.isArray(body.serverIds) || body.serverIds.length === 0 || body.serverIds.some((id) => typeof id !== 'string' || id.length === 0)) {
      return NextResponse.json({ error: 'Choose at least one server' }, { status: 400 });
    }
    if (body.groupId !== null && body.groupId !== '' && typeof body.groupId !== 'string') {
      return NextResponse.json({ error: 'Choose a group or Ungrouped' }, { status: 400 });
    }
    if (typeof body.revision !== 'string' || body.revision.length === 0) {
      return NextResponse.json({ error: 'Review the move again' }, { status: 400 });
    }
    const groupId = body.groupId === '' ? null : body.groupId ?? null;
    assignServerGroups(body.serverIds, groupId, body.revision);
    await AuditLogger.logConfigChange(
      'server_groups_assigned',
      authContext.userId,
      authContext.username,
      'server_group',
      { serverIds: body.serverIds, groupId },
      getClientIpAddress(request),
      request.headers.get('user-agent') || 'unknown'
    );
    return NextResponse.json({ success: true, groupId });
  } catch (error) {
    if (error instanceof ServerGroupError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : 'Failed to move the servers';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}));
