import { MongoClient, Db } from 'mongodb';

export const COLLECTIONS = {
  GALLERY_CATEGORIES: 'gallery_categories',
  GALLERY_IMAGES: 'gallery_images',
  STUDENT_REGISTRATIONS: 'student_registrations',
} as const;

export interface GalleryCategory {
  id: string;
  name: string;
  created_at?: string;
}

export interface GalleryPhoto {
  id: string;
  public_id: string;
  secure_url: string;
  category: string;
  is_pinned: boolean;
  created_at?: string;
}

export interface StudentRegistration {
  id: string;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

const DEFAULT_DB_NAME = 'vishakahu_academy';

function cleanEnvValue(value: string | undefined): string {
  return (value || '').trim().replace(/^["']|["']$/g, '');
}

function resolveDbNameFromUri(uri: string): string | null {
  try {
    const parsed = new URL(uri);
    const pathname = parsed.pathname.replace(/^\/+/, '').trim();
    return pathname.length > 0 ? decodeURIComponent(pathname) : null;
  } catch {
    return null;
  }
}

export function getMongoUri(): string {
  return cleanEnvValue(process.env.MONGODB_URI);
}

export function getMongoDbName(uri?: string): string {
  const explicit = cleanEnvValue(process.env.MONGODB_DB);
  if (explicit) return explicit;

  const targetUri = uri ?? getMongoUri();
  if (targetUri) {
    const fromUri = resolveDbNameFromUri(targetUri);
    if (fromUri) return fromUri;
  }

  return DEFAULT_DB_NAME;
}

declare global {
  var __vishakahuMongoClientPromise: Promise<MongoClient> | undefined;
}

export async function getMongoClient(): Promise<MongoClient> {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error('Missing MONGODB_URI environment variable.');
  }

  if (!globalThis.__vishakahuMongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });
    globalThis.__vishakahuMongoClientPromise = client.connect().catch((err) => {
      // Clear cached promise on failure so subsequent requests can retry
      globalThis.__vishakahuMongoClientPromise = undefined;
      throw err;
    });
  }

  return globalThis.__vishakahuMongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const uri = getMongoUri();
  const client = await getMongoClient();
  return client.db(getMongoDbName(uri));
}
