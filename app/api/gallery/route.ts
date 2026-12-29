import { NextResponse } from 'next/server';
import { COLLECTIONS, GalleryPhoto, getDb } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const db = await getDb();
    const data = await db
      .collection<GalleryPhoto>(COLLECTIONS.GALLERY_IMAGES)
      .find({}, { projection: { _id: 0 } })
      .sort({ is_pinned: -1, created_at: -1 })
      .toArray();

    return NextResponse.json(
      { items: data, source: 'mongodb' },
      {
        headers: {
          'Cache-Control': 'public, max-age=60, s-maxage=60',
        },
      }
    );
  } catch (error) {
    console.error('Error loading gallery photos from MongoDB:', error);
    return NextResponse.json(
      { items: [], error: String(error) },
      {
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
