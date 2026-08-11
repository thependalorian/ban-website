CREATE TABLE IF NOT EXISTS "type_definition" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"domain" text NOT NULL,
	"code" text NOT NULL,
	"label" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"meta" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "application" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"reference" text NOT NULL,
	"type_code" text NOT NULL,
	"status_code" text NOT NULL,
	"contact_first_name" text NOT NULL,
	"contact_last_name" text NOT NULL,
	"contact_email" text NOT NULL,
	"contact_phone" text,
	"contact_position" text,
	"legal_name" text,
	"trading_name" text,
	"registration_number" text,
	"answers" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"declaration_accepted" boolean DEFAULT false NOT NULL,
	"signed_name" text,
	"signed_at" timestamp with time zone,
	"profile_id" uuid,
	"membership_id" uuid,
	"proposed_amount" numeric(15, 2),
	"currency_code" char(3) DEFAULT 'NAD' NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "application_status_log" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"application_id" uuid NOT NULL,
	"from_status_code" text,
	"to_status_code" text NOT NULL,
	"note" text,
	"actor_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "application_document" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"application_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	"type_code" text NOT NULL,
	"deleted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "crm_activity" (
	"id" uuid PRIMARY KEY NOT NULL,
	"org_id" uuid DEFAULT 'a0000000-0000-4000-8000-000000000001' NOT NULL,
	"application_id" uuid NOT NULL,
	"type_code" text NOT NULL,
	"body" text NOT NULL,
	"actor_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "type_definition_org_domain_code_alive" ON "type_definition" ("org_id","domain","code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "type_definition_org_domain_alive" ON "type_definition" ("org_id","domain") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "application_org_reference_alive" ON "application" ("org_id","reference") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_org_status_alive" ON "application" ("org_id","status_code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_org_type_alive" ON "application" ("org_id","type_code") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_org_created_alive" ON "application" ("org_id","created_at") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_org_email_alive" ON "application" ("org_id","contact_email") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_status_log_org_app" ON "application_status_log" ("org_id","application_id","created_at");
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "application_document_org_app_alive" ON "application_document" ("org_id","application_id") WHERE "deleted_at" IS NULL;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "crm_activity_org_app" ON "crm_activity" ("org_id","application_id","created_at");
--> statement-breakpoint
INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
VALUES
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_type', 'corporate', 'Corporate', 1, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_type', 'associate', 'Associate', 2, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'submitted', 'Submitted', 1, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'under_review', 'Under review', 2, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'more_info', 'More information needed', 3, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'approved', 'Approved', 4, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'fee_due', 'Fee due', 5, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'activated', 'Activated', 6, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'rejected', 'Rejected', 7, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'application_status', 'withdrawn', 'Withdrawn', 8, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'company_registration', 'Company registration document', 1, '{"requiredFor":["corporate"]}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'identity', 'Identification document', 2, '{"requiredFor":["corporate","associate"]}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'company_profile', 'Company profile', 3, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'licence', 'Licence or regulatory documentation', 4, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'document_kind', 'additional', 'Additional documents requested by BAN', 5, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'note', 'Note', 1, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'call', 'Call', 2, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'email', 'Email', 3, '{}'::jsonb),
	(gen_random_uuid(), 'a0000000-0000-4000-8000-000000000001', 'activity_kind', 'review', 'Review', 4, '{}'::jsonb)
ON CONFLICT DO NOTHING;
