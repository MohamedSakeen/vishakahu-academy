import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const timestamp = new Date().toISOString();
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    console.error('[HealthCheck] Missing Supabase environment variables.');
    return NextResponse.json(
      { status: 'error', database: 'misconfigured', timestamp },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  try {
    const { error } = await supabase
      .from('gallery_images')
      .select('id', { head: true, count: 'exact' })
      .limit(1);

    if (error) {
      console.error('[HealthCheck] Supabase query failed:', error.message);
      return NextResponse.json(
        { status: 'error', database: 'unreachable', timestamp },
        { status: 503, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return NextResponse.json(
      { status: 'ok', database: 'connected', timestamp },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err) {
    console.error(
      '[HealthCheck] Unexpected error:',
      err instanceof Error ? err.message : err
    );
    return NextResponse.json(
      { status: 'error', database: 'unreachable', timestamp },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
