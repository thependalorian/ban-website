-- Soft-delete for CMS content + partners; unique live slug per type.
ALTER TABLE "content" ADD COLUMN IF NOT EXISTS "deleted_at" timestamptz;
ALTER TABLE "partners" ADD COLUMN IF NOT EXISTS "deleted_at" timestamptz;

CREATE UNIQUE INDEX IF NOT EXISTS "content_type_slug_alive"
  ON "content" ("type", "slug")
  WHERE "deleted_at" IS NULL;
