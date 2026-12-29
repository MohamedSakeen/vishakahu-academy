import { NextResponse } from 'next/server';
import { getDb, getMongoUri } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  const timestamp = new Date().toISOString();
  const mongoUri = getMongoUri();

  if (!mongoUri) {
    console.error('[HealthCheck] Missing MONGODB_URI environment variable.');
    return NextResponse.json(
      { status: 'error', database: 'misconfigured', timestamp },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const db = await getDb();
    await db.command({ ping: 1 });

    return NextResponse.json(
      { status: 'ok', database: 'connected', timestamp },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error(
      '[HealthCheck] MongoDB ping failed:',
      err instanceof Error ? err.message : err
    );
    return NextResponse.json(
      { status: 'error', database: 'unreachable', timestamp },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
