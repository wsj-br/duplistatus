import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin, requireAuth } from '@/lib/auth-middleware';
import { getServerAccess } from '@/lib/server-access';
import { createServerGroup, listVisibleServerGroups } from '@/lib/server-groups';
import { AuditLogger } from '@/lib/audit-logger';
import { getClientIpAddress } from '@/lib/ip-utils';

export const GET = withCSRF(requireAuth(async (request, authContext) => {
  try {
    const access = getServerAccess(authContext);
    const visible = listVisibleServerGroups(access);
    return NextResponse.json({
      groups: visible.groups.map((group) => ({
        id: group.id,
        name: group.name,
        createdAt: group.createdAt,
        updatedAt: group.updatedAt,
        serverCount: group.serverCount,
      })),
      ungroupedCount: visible.ungroupedCount,
      viewer: {
        unrestricted: access.unrestricted,
        assignedGroupId: access.assignedGroupId ?? null,
        assignedGroupName: access.assignedGroupName ?? null,
      },
    });
  } catch (error) {
    console.error('Failed to list server groups:', error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: 'Failed to list server groups' }, { status: 500 });
  }
}));

export const POST = withCSRF(requireAdmin(async (request: NextRequest, authContext) => {
  try {
    const body = await request.json() as { name?: unknown };
    const group = createServerGroup(body.name);
    await AuditLogger.logConfigChange(
      'server_group_created',
      authContext.userId,
      authContext.username,
      'server_group',
      { groupId: group.id, name: group.name },
      getClientIpAddress(request),
      request.headers.get('user-agent') || 'unknown'
    );
    return NextResponse.json(group);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create server group';
    const status = message === 'Failed to create server group' ? 500 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}));
