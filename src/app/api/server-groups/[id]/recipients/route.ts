import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { AuditLogger } from '@/lib/audit-logger';
import { getClientIpAddress } from '@/lib/ip-utils';
import { getServerGroup, ServerGroupError, setGroupNotificationRecipients } from '@/lib/server-groups';

function groupIdFrom(request: NextRequest): string {
  return request.nextUrl.pathname.split('/')[3] || '';
}

export const GET = withCSRF(requireAdmin(async (request) => {
  const group = getServerGroup(groupIdFrom(request));
  if (!group) {
    return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  }
  return NextResponse.json({ recipients: group.notificationRecipients });
}));

export const PUT = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  try {
    const id = groupIdFrom(request);
    const body = await request.json() as { recipients?: unknown };
    const recipients = setGroupNotificationRecipients(id, body.recipients);
    await AuditLogger.logConfigChange(
      'server_group_recipients_updated',
      authContext.userId,
      authContext.username,
      'server_group',
      { groupId: id, recipientCount: recipients.length },
      getClientIpAddress(request),
      request.headers.get('user-agent') || 'unknown'
    );
    return NextResponse.json({ recipients });
  } catch (error) {
    if (error instanceof ServerGroupError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : 'Failed to save the recipients';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}));
