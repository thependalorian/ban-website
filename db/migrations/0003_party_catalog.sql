ALTER TABLE "application" ADD COLUMN IF NOT EXISTS "party_id" uuid;
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "organization" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"legal_name" text NOT NULL,
	"status_code" text DEFAULT 'active' NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "party" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"kind_code" text NOT NULL,
	"status_code" text DEFAULT 'active' NOT NULL,
	"display_name" text NOT NULL,
	"email" text,
	"phone" text,
	"profile_id" uuid,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "party_party" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"from_party_id" uuid NOT NULL,
	"to_party_id" uuid NOT NULL,
	"rel_code" text NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "membership_status_log" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"membership_id" uuid NOT NULL,
	"from_status_code" text,
	"to_status_code" text NOT NULL,
	"note" text,
	"actor_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "generated_document" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"type_code" text NOT NULL,
	"application_id" uuid,
	"membership_id" uuid,
	"party_id" uuid,
	"media_id" uuid NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_org_party_alive" ON "application" ("org_id","party_id") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "organization_org_alive" ON "organization" ("org_id") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "party_org_email_alive" ON "party" ("org_id","email") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "party_org_kind_alive" ON "party" ("org_id","kind_code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "party_org_profile_alive" ON "party" ("org_id","profile_id") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "party_party_org_from_alive" ON "party_party" ("org_id","from_party_id","rel_code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "membership_status_log_org_membership" ON "membership_status_log" ("org_id","membership_id","created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "generated_document_org_app_alive" ON "generated_document" ("org_id","application_id","type_code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "generated_document_org_membership_alive" ON "generated_document" ("org_id","membership_id","type_code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
INSERT INTO "organization" ("id","org_id","legal_name","status_code")
SELECT 'a0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Blockchain Association of Namibia', 'active'
WHERE NOT EXISTS (
  SELECT 1 FROM "organization" WHERE "id" = 'a0000000-0000-4000-8000-000000000001' AND "deleted_at" IS NULL
);
--> statement-breakpoint
UPDATE "crm_activity" SET "type_code" = 'email' WHERE "type_code" = 'email_logged';
--> statement-breakpoint
UPDATE "crm_activity" SET "type_code" = 'call' WHERE "type_code" = 'call_logged';
--> statement-breakpoint
INSERT INTO "party" ("id","org_id","kind_code","status_code","display_name","email","phone","profile_id")
SELECT gen_random_uuid(), a."org_id", 'person', 'active',
  trim(a."contact_first_name" || ' ' || a."contact_last_name"),
  lower(a."contact_email"),
  a."contact_phone",
  a."profile_id"
FROM "application" a
WHERE a."deleted_at" IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM "party" p
    WHERE p."org_id" = a."org_id"
      AND p."kind_code" = 'person'
      AND p."deleted_at" IS NULL
      AND p."email" = lower(a."contact_email")
  );
--> statement-breakpoint
UPDATE "application" a
SET "party_id" = p."id"
FROM "party" p
WHERE a."party_id" IS NULL
  AND a."deleted_at" IS NULL
  AND p."deleted_at" IS NULL
  AND p."org_id" = a."org_id"
  AND p."kind_code" = 'person'
  AND p."email" = lower(a."contact_email");
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_type', 'corporate', 'Corporate membership', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_type' AND t.code = 'corporate' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_type', 'associate', 'Associate membership', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_type' AND t.code = 'associate' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'submitted', 'Submitted', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'submitted' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'under_review', 'Under review', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'under_review' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'more_info', 'More information requested', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'more_info' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'approved', 'Approved', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'approved' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'rejected', 'Rejected', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'rejected' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'withdrawn', 'Withdrawn', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'withdrawn' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'fee_due', 'Fee due', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'fee_due' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'activated', 'Activated', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'application_status' AND t.code = 'activated' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'note', 'Note', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'activity_kind' AND t.code = 'note' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'call', 'Call', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'activity_kind' AND t.code = 'call' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'email', 'Email', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'activity_kind' AND t.code = 'email' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'review', 'Review', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'activity_kind' AND t.code = 'review' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'status_change', 'Status change', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'activity_kind' AND t.code = 'status_change' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'document_request', 'Document request', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'activity_kind' AND t.code = 'document_request' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Private Company', 'Private Company', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Private Company' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Public Company', 'Public Company', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Public Company' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Non-Profit Organization', 'Non-Profit Organization', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Non-Profit Organization' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Partnership', 'Partnership', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Partnership' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Sole Proprietorship', 'Sole Proprietorship', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Sole Proprietorship' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Cooperative', 'Cooperative', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Cooperative' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Trust', 'Trust', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Trust' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Government Entity', 'Government Entity', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Government Entity' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Academic Institution', 'Academic Institution', 9, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Academic Institution' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'entity_type', 'Other', 'Other', 10, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'entity_type' AND t.code = 'Other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Financial Services / Banking', 'Financial Services / Banking', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Financial Services / Banking' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Fintech', 'Fintech', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Fintech' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Technology / Software', 'Technology / Software', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Technology / Software' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Telecommunications', 'Telecommunications', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Telecommunications' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Legal / Professional Services', 'Legal / Professional Services', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Legal / Professional Services' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Consulting', 'Consulting', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Consulting' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Education / Training', 'Education / Training', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Education / Training' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Government / Public Sector', 'Government / Public Sector', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Government / Public Sector' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Energy / Mining', 'Energy / Mining', 9, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Energy / Mining' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Agriculture', 'Agriculture', 10, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Agriculture' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Healthcare', 'Healthcare', 11, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Healthcare' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Media / Communications', 'Media / Communications', 12, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Media / Communications' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Retail / E-commerce', 'Retail / E-commerce', 13, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Retail / E-commerce' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Logistics / Supply Chain', 'Logistics / Supply Chain', 14, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Logistics / Supply Chain' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Investment / Venture Capital', 'Investment / Venture Capital', 15, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Investment / Venture Capital' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'industry', 'Other', 'Other', 16, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'industry' AND t.code = 'Other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_category', 'Startup', 'Startup', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_category' AND t.code = 'Startup' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_category', 'Enterprise', 'Enterprise', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_category' AND t.code = 'Enterprise' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_category', 'Corporate Membership', 'Corporate Membership', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_category' AND t.code = 'Corporate Membership' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'employee_band', '1-10', '1-10', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'employee_band' AND t.code = '1-10' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'employee_band', '11-50', '11-50', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'employee_band' AND t.code = '11-50' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'employee_band', '51-250', '51-250', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'employee_band' AND t.code = '51-250' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'employee_band', '251+', '251+', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'employee_band' AND t.code = '251+' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'geographic_reach', 'Namibia', 'Namibia', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'geographic_reach' AND t.code = 'Namibia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'geographic_reach', 'Southern Africa', 'Southern Africa', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'geographic_reach' AND t.code = 'Southern Africa' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'geographic_reach', 'Africa', 'Africa', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'geographic_reach' AND t.code = 'Africa' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'geographic_reach', 'International', 'International', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'geographic_reach' AND t.code = 'International' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'yes_no_exploring', 'Yes', 'Yes', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'yes_no_exploring' AND t.code = 'Yes' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'yes_no_exploring', 'No', 'No', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'yes_no_exploring' AND t.code = 'No' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'yes_no_exploring', 'Exploring', 'Exploring', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'yes_no_exploring' AND t.code = 'Exploring' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'Industry networking & collaboration', 'Industry networking & collaboration', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'Industry networking & collaboration' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'Policy & regulatory engagement', 'Policy & regulatory engagement', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'Policy & regulatory engagement' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'Blockchain & strategic partnerships', 'Blockchain & strategic partnerships', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'Blockchain & strategic partnerships' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'Industry visibility', 'Industry visibility', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'Industry visibility' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'Research & innovation', 'Research & innovation', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'Research & innovation' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'Events & conferences', 'Events & conferences', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'Events & conferences' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'corporate_why_join', 'other', 'Other', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'corporate_why_join' AND t.code = 'other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Sponsorship/Funding', 'Sponsorship/Funding', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Sponsorship/Funding' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Technical Expertise', 'Technical Expertise', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Technical Expertise' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Education/Training', 'Education/Training', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Education/Training' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Research', 'Research', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Research' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Events/Speakers', 'Events/Speakers', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Events/Speakers' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Technology/Infrastructure', 'Technology/Infrastructure', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Technology/Infrastructure' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Mentorship/Talent Development', 'Mentorship/Talent Development', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Mentorship/Talent Development' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'Industry Networks', 'Industry Networks', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'Industry Networks' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'contribute', 'other', 'Other', 9, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'contribute' AND t.code = 'other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Student', 'Student', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Student' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Professional', 'Professional', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Professional' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Entrepreneur', 'Entrepreneur', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Entrepreneur' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Academic / Researcher', 'Academic / Researcher', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Academic / Researcher' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Developer / Technologist', 'Developer / Technologist', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Developer / Technologist' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Investor', 'Investor', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Investor' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Consultant', 'Consultant', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Consultant' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Public Sector / Government', 'Public Sector / Government', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Public Sector / Government' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'persona', 'Other', 'Other', 9, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'persona' AND t.code = 'Other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Blockchain education and knowledge', 'Blockchain education and knowledge', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Blockchain education and knowledge' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Networking and industry connections', 'Networking and industry connections', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Networking and industry connections' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Workshops, training, and skills development', 'Workshops, training, and skills development', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Workshops, training, and skills development' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Career opportunities', 'Career opportunities', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Career opportunities' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Mentorships and professional guidance', 'Mentorships and professional guidance', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Mentorships and professional guidance' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Opportunities to contribute to the blockchain ecosystem', 'Opportunities to contribute to the blockchain ecosystem', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Opportunities to contribute to the blockchain ecosystem' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'Access to industry events', 'Access to industry events', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'Access to industry events' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'learn_gain', 'other', 'Other', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'learn_gain' AND t.code = 'other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'Attend Association events and programs', 'Attend Association events and programs', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'Attend Association events and programs' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'Volunteer at Asssociation Activities', 'Volunteer at Asssociation Activities', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'Volunteer at Asssociation Activities' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'Share professional knowledge or expertise', 'Share professional knowledge or expertise', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'Share professional knowledge or expertise' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'Participate in research or discussions', 'Participate in research or discussions', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'Participate in research or discussions' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'Support blockchain education', 'Support blockchain education', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'Support blockchain education' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'Help with community initiatives', 'Help with community initiatives', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'Help with community initiatives' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'I am currently exploring how I can contribute', 'I am currently exploring how I can contribute', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'I am currently exploring how I can contribute' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'participation', 'other', 'Other', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'participation' AND t.code = 'other' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Namibia', 'Namibia', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Namibia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Afghanistan', 'Afghanistan', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Afghanistan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Albania', 'Albania', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Albania' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Algeria', 'Algeria', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Algeria' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'American Samoa', 'American Samoa', 5, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'American Samoa' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Andorra', 'Andorra', 6, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Andorra' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Angola', 'Angola', 7, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Angola' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Anguilla', 'Anguilla', 8, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Anguilla' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Antigua and Barbuda', 'Antigua and Barbuda', 9, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Antigua and Barbuda' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Argentina', 'Argentina', 10, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Argentina' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Armenia', 'Armenia', 11, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Armenia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Aruba', 'Aruba', 12, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Aruba' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Australia', 'Australia', 13, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Australia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Austria', 'Austria', 14, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Austria' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Azerbaijan', 'Azerbaijan', 15, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Azerbaijan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'The Bahamas', 'The Bahamas', 16, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'The Bahamas' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bahrain', 'Bahrain', 17, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bahrain' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bangladesh', 'Bangladesh', 18, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bangladesh' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Barbados', 'Barbados', 19, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Barbados' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Belarus', 'Belarus', 20, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Belarus' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Belgium', 'Belgium', 21, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Belgium' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Belize', 'Belize', 22, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Belize' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Benin', 'Benin', 23, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Benin' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bermuda', 'Bermuda', 24, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bermuda' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bhutan', 'Bhutan', 25, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bhutan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bolivia', 'Bolivia', 26, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bolivia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bosnia and Herzegovina', 'Bosnia and Herzegovina', 27, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bosnia and Herzegovina' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Botswana', 'Botswana', 28, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Botswana' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Brazil', 'Brazil', 29, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Brazil' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Brunei', 'Brunei', 30, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Brunei' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Bulgaria', 'Bulgaria', 31, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Bulgaria' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Burkina Faso', 'Burkina Faso', 32, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Burkina Faso' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Burundi', 'Burundi', 33, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Burundi' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cambodia', 'Cambodia', 34, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cambodia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cameroon', 'Cameroon', 35, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cameroon' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Canada', 'Canada', 36, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Canada' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cape Verde', 'Cape Verde', 37, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cape Verde' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cayman Islands', 'Cayman Islands', 38, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cayman Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Central African Republic', 'Central African Republic', 39, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Central African Republic' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Chad', 'Chad', 40, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Chad' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Chile', 'Chile', 41, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Chile' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'China', 'China', 42, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'China' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Christmas Island', 'Christmas Island', 43, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Christmas Island' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cocos (Keeling) Islands', 'Cocos (Keeling) Islands', 44, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cocos (Keeling) Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Colombia', 'Colombia', 45, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Colombia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Comoros', 'Comoros', 46, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Comoros' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Congo', 'Congo', 47, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Congo' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cook Islands', 'Cook Islands', 48, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cook Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Costa Rica', 'Costa Rica', 49, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Costa Rica' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cote d''Ivoire', 'Cote d''Ivoire', 50, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cote d''Ivoire' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Croatia', 'Croatia', 51, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Croatia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cuba', 'Cuba', 52, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cuba' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Curaçao', 'Curaçao', 53, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Curaçao' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Cyprus', 'Cyprus', 54, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Cyprus' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Czech Republic', 'Czech Republic', 55, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Czech Republic' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Democratic Republic of the Congo', 'Democratic Republic of the Congo', 56, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Democratic Republic of the Congo' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Denmark', 'Denmark', 57, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Denmark' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Djibouti', 'Djibouti', 58, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Djibouti' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Dominica', 'Dominica', 59, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Dominica' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Dominican Republic', 'Dominican Republic', 60, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Dominican Republic' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Ecuador', 'Ecuador', 61, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Ecuador' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Egypt', 'Egypt', 62, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Egypt' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'El Salvador', 'El Salvador', 63, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'El Salvador' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Equatorial Guinea', 'Equatorial Guinea', 64, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Equatorial Guinea' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Eritrea', 'Eritrea', 65, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Eritrea' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Estonia', 'Estonia', 66, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Estonia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Ethiopia', 'Ethiopia', 67, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Ethiopia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Falkland Islands', 'Falkland Islands', 68, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Falkland Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Faroe Islands', 'Faroe Islands', 69, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Faroe Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Fiji', 'Fiji', 70, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Fiji' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Finland', 'Finland', 71, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Finland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'France', 'France', 72, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'France' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'French Polynesia', 'French Polynesia', 73, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'French Polynesia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Gabon', 'Gabon', 74, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Gabon' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'The Gambia', 'The Gambia', 75, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'The Gambia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Georgia', 'Georgia', 76, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Georgia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Germany', 'Germany', 77, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Germany' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Ghana', 'Ghana', 78, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Ghana' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Gibraltar', 'Gibraltar', 79, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Gibraltar' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Greece', 'Greece', 80, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Greece' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Greenland', 'Greenland', 81, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Greenland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Grenada', 'Grenada', 82, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Grenada' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guadeloupe', 'Guadeloupe', 83, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guadeloupe' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guam', 'Guam', 84, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guam' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guatemala', 'Guatemala', 85, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guatemala' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guernsey', 'Guernsey', 86, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guernsey' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guinea', 'Guinea', 87, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guinea' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guinea-Bissau', 'Guinea-Bissau', 88, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guinea-Bissau' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Guyana', 'Guyana', 89, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Guyana' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Haiti', 'Haiti', 90, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Haiti' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Honduras', 'Honduras', 91, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Honduras' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Hong Kong', 'Hong Kong', 92, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Hong Kong' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Hungary', 'Hungary', 93, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Hungary' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Iceland', 'Iceland', 94, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Iceland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'India', 'India', 95, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'India' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Indonesia', 'Indonesia', 96, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Indonesia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Iran', 'Iran', 97, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Iran' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Iraq', 'Iraq', 98, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Iraq' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Ireland', 'Ireland', 99, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Ireland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Israel', 'Israel', 100, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Israel' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Italy', 'Italy', 101, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Italy' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Jamaica', 'Jamaica', 102, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Jamaica' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Japan', 'Japan', 103, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Japan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Jersey', 'Jersey', 104, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Jersey' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Jordan', 'Jordan', 105, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Jordan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Kazakhstan', 'Kazakhstan', 106, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Kazakhstan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Kenya', 'Kenya', 107, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Kenya' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Kiribati', 'Kiribati', 108, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Kiribati' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'North Korea', 'North Korea', 109, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'North Korea' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'South Korea', 'South Korea', 110, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'South Korea' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Kosovo', 'Kosovo', 111, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Kosovo' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Kuwait', 'Kuwait', 112, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Kuwait' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Kyrgyzstan', 'Kyrgyzstan', 113, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Kyrgyzstan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Laos', 'Laos', 114, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Laos' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Latvia', 'Latvia', 115, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Latvia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Lebanon', 'Lebanon', 116, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Lebanon' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Lesotho', 'Lesotho', 117, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Lesotho' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Liberia', 'Liberia', 118, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Liberia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Libya', 'Libya', 119, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Libya' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Liechtenstein', 'Liechtenstein', 120, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Liechtenstein' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Lithuania', 'Lithuania', 121, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Lithuania' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Luxembourg', 'Luxembourg', 122, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Luxembourg' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Macau', 'Macau', 123, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Macau' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Macedonia', 'Macedonia', 124, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Macedonia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Madagascar', 'Madagascar', 125, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Madagascar' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Malawi', 'Malawi', 126, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Malawi' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Malaysia', 'Malaysia', 127, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Malaysia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Maldives', 'Maldives', 128, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Maldives' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mali', 'Mali', 129, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mali' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Malta', 'Malta', 130, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Malta' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Marshall Islands', 'Marshall Islands', 131, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Marshall Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Martinique', 'Martinique', 132, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Martinique' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mauritania', 'Mauritania', 133, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mauritania' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mauritius', 'Mauritius', 134, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mauritius' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mayotte', 'Mayotte', 135, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mayotte' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mexico', 'Mexico', 136, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mexico' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Micronesia', 'Micronesia', 137, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Micronesia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Moldova', 'Moldova', 138, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Moldova' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Monaco', 'Monaco', 139, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Monaco' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mongolia', 'Mongolia', 140, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mongolia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Montenegro', 'Montenegro', 141, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Montenegro' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Montserrat', 'Montserrat', 142, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Montserrat' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Morocco', 'Morocco', 143, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Morocco' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Mozambique', 'Mozambique', 144, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Mozambique' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Myanmar', 'Myanmar', 145, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Myanmar' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Nagorno-Karabakh', 'Nagorno-Karabakh', 146, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Nagorno-Karabakh' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Nauru', 'Nauru', 147, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Nauru' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Nepal', 'Nepal', 148, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Nepal' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Netherlands', 'Netherlands', 149, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Netherlands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Netherlands Antilles', 'Netherlands Antilles', 150, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Netherlands Antilles' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'New Caledonia', 'New Caledonia', 151, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'New Caledonia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'New Zealand', 'New Zealand', 152, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'New Zealand' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Nicaragua', 'Nicaragua', 153, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Nicaragua' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Niger', 'Niger', 154, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Niger' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Nigeria', 'Nigeria', 155, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Nigeria' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Niue', 'Niue', 156, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Niue' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Norfolk Island', 'Norfolk Island', 157, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Norfolk Island' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Turkish Republic of Northern Cyprus', 'Turkish Republic of Northern Cyprus', 158, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Turkish Republic of Northern Cyprus' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Northern Mariana', 'Northern Mariana', 159, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Northern Mariana' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Norway', 'Norway', 160, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Norway' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Oman', 'Oman', 161, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Oman' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Pakistan', 'Pakistan', 162, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Pakistan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Palau', 'Palau', 163, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Palau' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Palestine', 'Palestine', 164, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Palestine' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Panama', 'Panama', 165, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Panama' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Papua New Guinea', 'Papua New Guinea', 166, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Papua New Guinea' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Paraguay', 'Paraguay', 167, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Paraguay' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Peru', 'Peru', 168, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Peru' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Philippines', 'Philippines', 169, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Philippines' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Pitcairn Islands', 'Pitcairn Islands', 170, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Pitcairn Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Poland', 'Poland', 171, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Poland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Portugal', 'Portugal', 172, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Portugal' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Puerto Rico', 'Puerto Rico', 173, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Puerto Rico' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Qatar', 'Qatar', 174, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Qatar' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Republic of the Congo', 'Republic of the Congo', 175, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Republic of the Congo' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Romania', 'Romania', 176, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Romania' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Russia', 'Russia', 177, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Russia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Rwanda', 'Rwanda', 178, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Rwanda' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Barthelemy', 'Saint Barthelemy', 179, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Barthelemy' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Helena', 'Saint Helena', 180, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Helena' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Kitts and Nevis', 'Saint Kitts and Nevis', 181, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Kitts and Nevis' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Lucia', 'Saint Lucia', 182, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Lucia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Martin', 'Saint Martin', 183, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Martin' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Pierre and Miquelon', 'Saint Pierre and Miquelon', 184, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Pierre and Miquelon' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saint Vincent and the Grenadines', 'Saint Vincent and the Grenadines', 185, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saint Vincent and the Grenadines' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Samoa', 'Samoa', 186, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Samoa' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'San Marino', 'San Marino', 187, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'San Marino' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Sao Tome and Principe', 'Sao Tome and Principe', 188, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Sao Tome and Principe' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Saudi Arabia', 'Saudi Arabia', 189, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Saudi Arabia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Senegal', 'Senegal', 190, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Senegal' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Serbia', 'Serbia', 191, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Serbia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Seychelles', 'Seychelles', 192, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Seychelles' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Sierra Leone', 'Sierra Leone', 193, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Sierra Leone' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Singapore', 'Singapore', 194, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Singapore' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Slovakia', 'Slovakia', 195, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Slovakia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Slovenia', 'Slovenia', 196, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Slovenia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Solomon Islands', 'Solomon Islands', 197, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Solomon Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Somalia', 'Somalia', 198, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Somalia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Somaliland', 'Somaliland', 199, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Somaliland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'South Africa', 'South Africa', 200, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'South Africa' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'South Ossetia', 'South Ossetia', 201, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'South Ossetia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'South Sudan', 'South Sudan', 202, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'South Sudan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Spain', 'Spain', 203, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Spain' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Sri Lanka', 'Sri Lanka', 204, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Sri Lanka' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Sudan', 'Sudan', 205, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Sudan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Suriname', 'Suriname', 206, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Suriname' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Svalbard', 'Svalbard', 207, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Svalbard' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'eSwatini', 'eSwatini', 208, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'eSwatini' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Sweden', 'Sweden', 209, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Sweden' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Switzerland', 'Switzerland', 210, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Switzerland' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Syria', 'Syria', 211, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Syria' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Taiwan', 'Taiwan', 212, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Taiwan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tajikistan', 'Tajikistan', 213, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tajikistan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tanzania', 'Tanzania', 214, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tanzania' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Thailand', 'Thailand', 215, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Thailand' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Timor-Leste', 'Timor-Leste', 216, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Timor-Leste' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Togo', 'Togo', 217, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Togo' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tokelau', 'Tokelau', 218, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tokelau' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tonga', 'Tonga', 219, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tonga' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Transnistria Pridnestrovie', 'Transnistria Pridnestrovie', 220, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Transnistria Pridnestrovie' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Trinidad and Tobago', 'Trinidad and Tobago', 221, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Trinidad and Tobago' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tristan da Cunha', 'Tristan da Cunha', 222, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tristan da Cunha' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tunisia', 'Tunisia', 223, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tunisia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Turkey', 'Turkey', 224, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Turkey' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Turkmenistan', 'Turkmenistan', 225, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Turkmenistan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Turks and Caicos Islands', 'Turks and Caicos Islands', 226, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Turks and Caicos Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Tuvalu', 'Tuvalu', 227, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Tuvalu' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Uganda', 'Uganda', 228, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Uganda' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Ukraine', 'Ukraine', 229, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Ukraine' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'United Arab Emirates', 'United Arab Emirates', 230, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'United Arab Emirates' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'United Kingdom', 'United Kingdom', 231, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'United Kingdom' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'United States', 'United States', 232, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'United States' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Uruguay', 'Uruguay', 233, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Uruguay' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Uzbekistan', 'Uzbekistan', 234, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Uzbekistan' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Vanuatu', 'Vanuatu', 235, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Vanuatu' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Vatican City', 'Vatican City', 236, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Vatican City' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Venezuela', 'Venezuela', 237, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Venezuela' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Vietnam', 'Vietnam', 238, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Vietnam' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'British Virgin Islands', 'British Virgin Islands', 239, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'British Virgin Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Isle of Man', 'Isle of Man', 240, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Isle of Man' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'US Virgin Islands', 'US Virgin Islands', 241, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'US Virgin Islands' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Wallis and Futuna', 'Wallis and Futuna', 242, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Wallis and Futuna' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Western Sahara', 'Western Sahara', 243, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Western Sahara' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Yemen', 'Yemen', 244, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Yemen' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Zambia', 'Zambia', 245, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Zambia' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'nationality', 'Zimbabwe', 'Zimbabwe', 246, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'nationality' AND t.code = 'Zimbabwe' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'party_kind', 'person', 'Person', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'party_kind' AND t.code = 'person' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'party_kind', 'organization', 'Organisation', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'party_kind' AND t.code = 'organization' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'party_rel', 'signatory_of', 'Signatory of', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'party_rel' AND t.code = 'signatory_of' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_status', 'pending', 'Pending', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_status' AND t.code = 'pending' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_status', 'active', 'Active', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_status' AND t.code = 'active' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_status', 'lapsed', 'Lapsed', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_status' AND t.code = 'lapsed' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'membership_status', 'cancelled', 'Cancelled', 4, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'membership_status' AND t.code = 'cancelled' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'generated_document_kind', 'application_pack', 'Application pack', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'generated_document_kind' AND t.code = 'application_pack' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'generated_document_kind', 'certificate', 'Membership certificate', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'generated_document_kind' AND t.code = 'certificate' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'generated_document_kind', 'receipt', 'Payment receipt', 3, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'generated_document_kind' AND t.code = 'receipt' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'signature', 'Signature', 1, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'document_kind' AND t.code = 'signature' AND t.deleted_at IS NULL
);
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'application_pack', 'Application pack', 2, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = 'a0000000-0000-4000-8000-000000000001' AND t.domain = 'document_kind' AND t.code = 'application_pack' AND t.deleted_at IS NULL
);
