import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { AuditLogger } from '@/lib/audit-logger';
import { getClientIpAddress } from '@/lib/ip-utils';
import { deleteServerGroup, getServerGroup, previewGroupDeletion, renameServerGroup } from '@/lib/server-groups';

function groupIdFrom(request: NextRequest): string {
  return request.nextUrl.pathname.split('/')[3] || '';
}

export const GET = withCSRF(requireAdmin(async (request) => {
  const group = getServerGroup(groupIdFrom(request));
  if (!group) {
    return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  }
  return NextResponse.json({ group, impact: previewGroupDeletion(group.id) });
}));

export const PATCH = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  try {
    const body = await request.json() as { name?: unknown };
    const group = renameServerGroup(groupIdFrom(request), body.name);
    await AuditLogger.logConfigChange(
      'server_group_renamed',
      authContext.userId,
      authContext.username,
      'server_group',
      { groupId: group.id, name: group.name },
      getClientIpAddress(request),
      request.headers.get('user-agent') || 'unknown'
    );
    return NextResponse.json(group);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to rename server group';
    return NextResponse.json({ error: message }, { status: message === 'Group not found' ? 404 : 400 });
  }
}));

export const DELETE = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  try {
    const id = groupIdFrom(request);
    const impact = previewGroupDeletion(id);
    if (!impact) {
      return NextResponse.json({ error: 'Group not found' }, { status: 404 });
    }
    deleteServerGroup(id);
    await AuditLogger.logConfigChange(
      'server_group_deleted',
      authContext.userId,
      authContext.username,
      'server_group',
      { groupId: id, impact },
      getClientIpAddress(request),
      request.headers.get('user-agent') || 'unknown'
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete server group';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}));
