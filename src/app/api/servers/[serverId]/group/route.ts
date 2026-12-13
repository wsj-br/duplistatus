import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { AuditLogger } from '@/lib/audit-logger';
import { getClientIpAddress } from '@/lib/ip-utils';
import { assignServerGroup } from '@/lib/server-groups';

export const PATCH = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  try {
    const serverId = request.nextUrl.pathname.split('/')[3] || '';
    const body = await request.json() as { groupId?: unknown };
    const groupId = body.groupId === null || body.groupId === '' ? null : body.groupId;
    if (groupId !== null && typeof groupId !== 'string') {
      return NextResponse.json({ error: 'Choose a group or Ungrouped' }, { status: 400 });
    }
    assignServerGroup(serverId, groupId);
    await AuditLogger.logServerOperation(
      'server_group_assigned',
      authContext.userId,
      authContext.username,
      serverId,
      { groupId },
      getClientIpAddress(request),
      request.headers.get('user-agent') || 'unknown'
    );
    return NextResponse.json({ success: true, groupId });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to change the server group';
    return NextResponse.json({ error: message }, { status: message === 'Server not found' || message === 'Group not found' ? 404 : 400 });
  }
}));
