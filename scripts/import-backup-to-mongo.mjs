import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { MongoClient } from 'mongodb';

const DEFAULT_DB_NAME = 'vishakahu_academy';

function parseArgs(argv) {
  const args = { file: null, dryRun: false, envFile: '.env.local' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      args.dryRun = true;
    } else if (arg === '--env' && argv[i + 1]) {
      args.envFile = argv[++i];
    } else if (!arg.startsWith('--') && !args.file) {
      args.file = arg;
    }
  }
  return args;
}

function loadEnvFile(envFile) {
  const resolved = path.isAbsolute(envFile)
    ? envFile
    : path.join(process.cwd(), envFile);

  if (!fs.existsSync(resolved)) {
    throw new Error(`Env file not found: ${resolved}`);
  }

  const content = fs.readFileSync(resolved, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function cleanValue(val) {
  return (val || '').trim().replace(/^["']|["']$/g, '');
}

function resolveDbName(uri) {
  const explicit = cleanValue(process.env.MONGODB_DB);
  if (explicit) return explicit;
  try {
    const parsed = new URL(uri);
    const pathname = parsed.pathname.replace(/^\/+/, '').trim();
    if (pathname) return decodeURIComponent(pathname);
  } catch {
    // ignore parse error
  }
  return DEFAULT_DB_NAME;
}

function unescapePgCopyField(raw) {
  if (raw === '\\N') return null;
  let out = '';
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '\\' && i + 1 < raw.length) {
      const next = raw[++i];
      if (next === 't') out += '\t';
      else if (next === 'n') out += '\n';
      else if (next === 'r') out += '\r';
      else if (next === 'b') out += '\b';
      else if (next === 'f') out += '\f';
      else if (next === 'v') out += '\v';
      else out += next;
    } else {
      out += ch;
    }
  }
  return out;
}

function convertPgTimestampToIso(val) {
  if (typeof val !== 'string') return val;
  // Convert "2026-10-01 18:11:13.511566+00" -> valid ISO string
  const normalized = val.replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00');
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? val : d.toISOString();
}

function coerceValue(table, col, value) {
  if (value === null) return null;
  if (col === 'created_at' || col === 'updated_at') {
    return convertPgTimestampToIso(value);
  }
  if (table === 'gallery_images' && col === 'is_pinned') {
    return value === 't' || value === 'true' || value === true;
  }
  if (table === 'student_registrations' && col === 'id') {
    return String(value);
  }
  return value;
}

function parsePublicCopyBlocks(sqlText) {
  const tables = [];
  const copyRe = /^COPY\s+public\.([^\s(]+)\s*\(([^)]+)\)\s+FROM\s+stdin;\r?\n([\s\S]*?)^\\\.$/gm;

  for (const match of sqlText.matchAll(copyRe)) {
    const tableName = match[1].trim();
    const columns = match[2].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const body = match[3];
    const lines = body.split(/\r?\n/).filter((l) => l.length > 0);

    const rows = lines.map((line) => {
      const fields = line.split('\t');
      const doc = {};
      for (let i = 0; i < columns.length; i++) {
        const col = columns[i];
        const unescaped = i < fields.length ? unescapePgCopyField(fields[i]) : null;
        doc[col] = coerceValue(tableName, col, unescaped);
      }
      return doc;
    });

    tables.push({ tableName, columns, rows });
  }

  return tables;
}

function getValidatorForTable(tableName) {
  if (tableName === 'gallery_categories') {
    return {
      $jsonSchema: {
        bsonType: 'object',
        required: ['id', 'name'],
        properties: {
          id: { bsonType: 'string' },
          name: { bsonType: 'string' },
          created_at: { bsonType: ['string', 'date', 'null'] },
        },
      },
    };
  }
  if (tableName === 'gallery_images') {
    return {
      $jsonSchema: {
        bsonType: 'object',
        required: ['id', 'public_id', 'secure_url', 'category'],
        properties: {
          id: { bsonType: 'string' },
          public_id: { bsonType: 'string' },
          secure_url: { bsonType: 'string' },
          category: { bsonType: 'string' },
          is_pinned: { bsonType: ['bool', 'null'] },
          created_at: { bsonType: ['string', 'date', 'null'] },
        },
      },
    };
  }
  if (tableName === 'student_registrations') {
    return {
      $jsonSchema: {
        bsonType: 'object',
        required: ['id', 'name', 'email', 'phone'],
        properties: {
          id: { bsonType: ['string', 'int', 'long'] },
          name: { bsonType: 'string' },
          email: { bsonType: 'string' },
          phone: { bsonType: 'string' },
          created_at: { bsonType: ['string', 'date', 'null'] },
        },
      },
    };
  }
  return null;
}

async function ensureCollectionSchemaAndIndexes(db, tableName) {
  const existing = await db.listCollections({ name: tableName }).toArray();
  const validator = getValidatorForTable(tableName);

  if (existing.length === 0) {
    await db.createCollection(
      tableName,
      validator
        ? { validator, validationLevel: 'moderate', validationAction: 'warn' }
        : {}
    );
  } else if (validator) {
    await db.command({
      collMod: tableName,
      validator,
      validationLevel: 'moderate',
      validationAction: 'warn',
    });
  }

  const col = db.collection(tableName);
  await col.createIndex({ id: 1 }, { unique: true, name: 'idx_id_unique' });

  if (tableName === 'gallery_categories') {
    await col.createIndex({ name: 1 }, { unique: true, name: 'idx_category_name_unique' });
  } else if (tableName === 'gallery_images') {
    await col.createIndex(
      { is_pinned: -1, created_at: -1 },
      { name: 'idx_gallery_pinned_created' }
    );
    await col.createIndex({ category: 1 }, { name: 'idx_gallery_category' });
  } else if (tableName === 'student_registrations') {
    await col.createIndex({ created_at: -1 }, { name: 'idx_registrations_created_desc' });
    await col.createIndex({ email: 1 }, { name: 'idx_registrations_email' });
  }
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.file) {
    throw new Error(
      'Usage: node scripts/import-backup-to-mongo.mjs <path-to-backup.gz|.sql> [--dry-run] [--env .env.local]'
    );
  }

  loadEnvFile(args.envFile);
  const mongoUri = cleanValue(process.env.MONGODB_URI);
  if (!mongoUri) {
    throw new Error('Missing MONGODB_URI in env.');
  }

  const resolvedFile = path.isAbsolute(args.file)
    ? args.file
    : path.join(process.cwd(), args.file);
  if (!fs.existsSync(resolvedFile)) {
    throw new Error(`Backup file not found: ${resolvedFile}`);
  }

  const rawBuf = fs.readFileSync(resolvedFile);
  const sqlText = resolvedFile.endsWith('.gz')
    ? zlib.gunzipSync(rawBuf).toString('utf8')
    : rawBuf.toString('utf8');

  const tables = parsePublicCopyBlocks(sqlText);
  if (tables.length === 0) {
    throw new Error('No public.* COPY blocks found in backup file.');
  }

  const dbName = resolveDbName(mongoUri);
  console.log('==============================================');
  console.log('PostgreSQL Backup -> MongoDB Importer');
  console.log(`Backup: ${path.basename(resolvedFile)}`);
  console.log(`Mode: ${args.dryRun ? 'DRY RUN (no writes)' : 'LIVE IMPORT'}`);
  console.log(`Target MongoDB database: ${dbName}`);
  console.log('==============================================\n');

  const client = new MongoClient(mongoUri, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  const db = client.db(dbName);

  try {
    await db.command({ ping: 1 });
    console.log('✅ MongoDB connection verified.\n');

    const summary = [];
    let mismatch = false;

    for (const { tableName, columns, rows } of tables) {
      console.log(`📦 ${tableName}: ${rows.length} rows | cols: ${columns.join(', ')}`);

      if (args.dryRun) {
        summary.push({ table: tableName, backupCount: rows.length, mongoCount: '(dry-run)', status: 'OK' });
        continue;
      }

      await ensureCollectionSchemaAndIndexes(db, tableName);

      const col = db.collection(tableName);
      if (rows.length > 0) {
        const ops = rows.map((row) => ({
          updateOne: {
            filter: { id: row.id },
            update: { $set: row },
            upsert: true,
          },
        }));
        await col.bulkWrite(ops, { ordered: false });
      }

      const mongoCount = await col.countDocuments({});
      const match = mongoCount === rows.length;
      if (!match) mismatch = true;

      summary.push({
        table: tableName,
        backupCount: rows.length,
        mongoCount,
        status: match ? 'MATCH' : 'MISMATCH',
      });
    }

    console.log('\n==============================================');
    console.log('Verification Summary');
    console.log('==============================================');
    console.table(summary);

    if (mismatch) {
      console.error('❌ One or more collection counts did not match the backup.');
      process.exitCode = 1;
    } else if (!args.dryRun) {
      console.log('✅ All backup tables imported and verified in MongoDB!');
    }
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error('❌ Backup import failed:', err.message);
  process.exit(1);
});
