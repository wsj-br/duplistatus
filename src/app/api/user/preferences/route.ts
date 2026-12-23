import { NextRequest, NextResponse } from 'next/server';
import { withCSRF } from '@/lib/csrf-middleware';
import { requireAuth } from '@/lib/auth-middleware';
import { ensureDatabaseInitialized } from '@/lib/db';
import { parseUserPreferencesPatch } from '@/lib/user-preferences';
import { getStoredUserPreferences, patchUserPreferences } from '@/lib/user-preferences-store';

export const GET = withCSRF(requireAuth(async (_request: NextRequest, authContext) => {
  try {
    await ensureDatabaseInitialized();
    return NextResponse.json({
      preferences: getStoredUserPreferences(authContext.userId),
    });
  } catch (error) {
    console.error('[UserPreferences] Get preferences error:', error);
    return NextResponse.json(
      { error: 'Internal server error', errorCode: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}));

export const PATCH = withCSRF(requireAuth(async (request: NextRequest, authContext) => {
  try {
    await ensureDatabaseInitialized();

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Invalid preferences', errorCode: 'PREFERENCES_INVALID' },
        { status: 400 },
      );
    }

    const patch = parseUserPreferencesPatch(body);
    if (!patch) {
      return NextResponse.json(
        { error: 'Invalid preferences', errorCode: 'PREFERENCES_INVALID' },
        { status: 400 },
      );
    }

    const preferences = patchUserPreferences(authContext.userId, patch);
    return NextResponse.json({ preferences });
  } catch (error) {
    console.error('[UserPreferences] Update preferences error:', error);
    return NextResponse.json(
      { error: 'Internal server error', errorCode: 'INTERNAL_ERROR' },
      { status: 500 },
    );
  }
}));
