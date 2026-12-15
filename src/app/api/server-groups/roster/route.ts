import { NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAdmin } from '@/lib/auth-middleware';
import { listServerGroupRoster } from '@/lib/server-groups';

export const GET = withCSRF(requireAdmin(async () => {
  try {
    return NextResponse.json(listServerGroupRoster());
  } catch (error) {
    console.error('Failed to load the server group roster:', error instanceof Error ? error.message : String(error));
    return NextResponse.json({ error: 'Failed to load the server group roster' }, { status: 500 });
  }
}));
