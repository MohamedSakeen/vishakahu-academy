# MongoDB Atlas Workflow Guide

This guide covers managing `vishakahu_academy` collections directly in **MongoDB Atlas Data Explorer**.

## Database & Collections

- **Database**: `vishakahu_academy` (or override via `MONGODB_DB`)
- **Collections**:
  - `gallery_categories` — gallery category list (`id`, `name`, `created_at`)
  - `gallery_images` — Cloudinary gallery items served by `GET /api/gallery` (sorted by `is_pinned` desc, then `created_at` desc)
  - `student_registrations` — form submissions saved by `POST /api/register`

Indexes & JSON Schema validation (`validationLevel: "moderate"`) configured:
- `gallery_categories`: unique index on `id`, unique index on `name`
- `gallery_images`: unique index on `id`, sort index on `{ is_pinned: -1, created_at: -1 }`, filter index on `category`
- `student_registrations`: unique index on `id`, indexes on `{ created_at: -1 }` and `{ email: 1 }`

---

## 1. Viewing & Exporting Student Registrations

1. Open [MongoDB Atlas](https://cloud.mongodb.com) → **Clusters** → **Browse Collections**.
2. Select database **`vishakahu_academy`** → collection **`student_registrations`**.
3. To view newest registrations first, click **Options** → **Sort** → `{ "created_at": -1 }`.
4. To filter by email or phone, enter in the Filter bar:
   - Email: `{ "email": "student@example.com" }`
   - Phone: `{ "phone": "9876543210" }`
5. To export to CSV or JSON, click **Export Collection** (in MongoDB Compass or Atlas UI) and choose your format.

---

## 2. Managing Gallery Images (Add, Edit, Pin)

1. Open **`vishakahu_academy`** → **`gallery_images`**.
2. Click **Insert Document** and use this structure:

```json
{
  "id": "unique-uuid-string",
  "public_id": "vishakahu-gallery/dojo/your-public-id",
  "secure_url": "https://res.cloudinary.com/your-cloud/image/upload/.../image.jpg",
  "category": "tournament",
  "is_pinned": false,
  "created_at": "2026-12-29T12:00:00.000Z"
}
```

3. **Pinning a photo to the top**: hover the document → click the **Edit (pencil)** icon → change `"is_pinned"` to `true` → click **Update**.
   - Changes appear on `/api/gallery` within ~60 seconds (`Cache-Control: public, max-age=60, s-maxage=60`).

---

## 3. Re-Importing a PostgreSQL Backup (`.backup.gz` / `.sql`)

```bash
# Preview tables and row counts without writing
node scripts/import-backup-to-mongo.mjs ./db_cluster-25-12-2026@17-40-01.backup.gz --dry-run

# Run idempotent import + count verification
node scripts/import-backup-to-mongo.mjs ./db_cluster-25-12-2026@17-40-01.backup.gz
```

---

## 4. Production Deployment Checklist (Vercel)

1. In MongoDB Atlas → **Network Access**, allow Vercel serverless egress (`0.0.0.0/0` with strong database user credentials).
2. Add these environment variables in Vercel Project Settings:
   - `MONGODB_URI`
   - `MONGODB_DB` (optional, defaults to `vishakahu_academy`)
3. Deploy and verify:
   - `GET /api/health` returns `200` with `{ "status": "ok", "database": "connected" }`
   - `GET /api/gallery` returns `{ "items": [...], "source": "mongodb" }`
   - `POST /api/register` inserts a record visible in Atlas `student_registrations`
