-- Membership plans: replace tier enum with plan_code; admin-configured via type_definition.

ALTER TABLE "application" ADD COLUMN IF NOT EXISTS "plan_code" text;

ALTER TABLE "memberships" ADD COLUMN IF NOT EXISTS "plan_code" text;

UPDATE "memberships" SET "plan_code" = CASE
  WHEN "tier"::text = 'corporate' THEN 'corporate_standard'
  WHEN "tier"::text = 'student' THEN 'associate_student'
  ELSE 'associate_standard'
END
WHERE "plan_code" IS NULL;

ALTER TABLE "memberships" ALTER COLUMN "plan_code" SET NOT NULL;

ALTER TABLE "media" ADD COLUMN IF NOT EXISTS "min_plan_code" text;

UPDATE "media" SET "min_plan_code" = CASE
  WHEN "min_tier"::text = 'corporate' THEN 'corporate_standard'
  WHEN "min_tier"::text = 'student' THEN 'associate_student'
  WHEN "min_tier"::text = 'individual' THEN 'associate_standard'
  ELSE NULL
END
WHERE "min_tier" IS NOT NULL AND "min_plan_code" IS NULL;

ALTER TABLE "memberships" DROP COLUMN IF EXISTS "tier";
ALTER TABLE "media" DROP COLUMN IF EXISTS "min_tier";

DROP TYPE IF EXISTS "tier";

-- Seed membership_plan rows in type_definition
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_plan', 'associate_student', 'Associate — Student', 1,
  '{"application_types":["associate"],"amount_nad":"0.00","currency_code":"NAD","cadence":"monthly","who":"","benefits":[],"published":false,"featured":false,"show_price":false}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_plan' AND t.code = 'associate_student' AND t.deleted_at IS NULL
);

INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_plan', 'associate_standard', 'Associate — Individual', 2,
  '{"application_types":["associate"],"amount_nad":"0.00","currency_code":"NAD","cadence":"monthly","who":"","benefits":[],"published":false,"featured":false,"show_price":false}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_plan' AND t.code = 'associate_standard' AND t.deleted_at IS NULL
);

INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_plan', 'corporate_startup', 'Corporate — Startup', 3,
  '{"application_types":["corporate"],"amount_nad":"0.00","currency_code":"NAD","cadence":"monthly","who":"","benefits":[],"published":false,"featured":false,"show_price":false}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_plan' AND t.code = 'corporate_startup' AND t.deleted_at IS NULL
);

INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_plan', 'corporate_standard', 'Corporate — Enterprise', 4,
  '{"application_types":["corporate"],"amount_nad":"0.00","currency_code":"NAD","cadence":"monthly","who":"","benefits":[],"published":false,"featured":false,"show_price":false}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_plan' AND t.code = 'corporate_standard' AND t.deleted_at IS NULL
);
