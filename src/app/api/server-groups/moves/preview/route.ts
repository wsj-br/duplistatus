import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { previewBulkServerMove, ServerGroupError } from '@/lib/server-groups';

function readMoveRequest(body: { serverIds?: unknown; groupId?: unknown }): { serverIds: string[]; groupId: string | null } | NextResponse {
  if (!Array.isArray(body.serverIds) || body.serverIds.length === 0 || body.serverIds.some((id) => typeof id !== 'string' || id.length === 0)) {
    return NextResponse.json({ error: 'Choose at least one server' }, { status: 400 });
  }
  if (body.groupId !== null && body.groupId !== '' && typeof body.groupId !== 'string') {
    return NextResponse.json({ error: 'Choose a group or Ungrouped' }, { status: 400 });
  }
  return {
    serverIds: body.serverIds,
    groupId: body.groupId === '' ? null : body.groupId ?? null,
  };
}

export const POST = withCSRF(requireAdmin(async (request: NextRequest) => {
  try {
    const body = await request.json() as { serverIds?: unknown; groupId?: unknown };
    const parsed = readMoveRequest(body);
    if (parsed instanceof NextResponse) {
      return parsed;
    }
    return NextResponse.json(previewBulkServerMove(parsed.serverIds, parsed.groupId));
  } catch (error) {
    if (error instanceof ServerGroupError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    const message = error instanceof Error ? error.message : 'Failed to preview the move';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}));
