import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function handleMidnightReset(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { success: false, error: 'CRON_SECRET is not configured' },
        { status: 500 }
      );
    }

    const expectedSecret = cronSecret || 'gs-cron-secret-dev-only';
    if (!authHeader || authHeader !== `Bearer ${expectedSecret}`) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const result = await db.staffSession.deleteMany({
      where: { loginAt: { lt: thirtyDaysAgo } },
    });

    return NextResponse.json({
      success: true,
      message: 'Midnight reset completed',
      clearedSessions: result.count,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error('Midnight reset error:', error);
    return NextResponse.json({ success: false, error: 'Reset failed' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return handleMidnightReset(request);
}

export async function POST(request: NextRequest) {
  return handleMidnightReset(request);
}
