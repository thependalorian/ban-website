import {
  ACTIVITY_KINDS,
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  CONTRIBUTE_OPTIONS,
  CORPORATE_WHY_JOIN,
  EMPLOYEE_BANDS,
  ENTITY_TYPES,
  GEOGRAPHIC_REACH,
  INDUSTRIES,
  LEARN_GAIN_OPTIONS,
  MEMBERSHIP_CATEGORIES,
  NATIONALITIES,
  PARTICIPATION_OPTIONS,
  PERSONA_OPTIONS,
  YES_NO_EXPLORING,
  type CatalogOption,
} from "../lib/applications/catalog";
import { BAN_ORG_ID } from "../lib/applications/tenant";
import { FALLBACK_PLANS } from "../lib/memberships/plans";

const ORG = BAN_ORG_ID;

function esc(value: string): string {
  return value.replace(/'/g, "''");
}

function insertDomain(domain: string, options: readonly CatalogOption[]): string {
  return options
    .map((option, index) => {
      const sort = index + 1;
      return `INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), '${ORG}', '${esc(domain)}', '${esc(option.code)}', '${esc(option.label)}', ${sort}, '{}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = '${ORG}' AND t.domain = '${esc(domain)}' AND t.code = '${esc(option.code)}' AND t.deleted_at IS NULL
);`;
    })
    .join("\n--> statement-breakpoint\n");
}

function insertMembershipPlans(): string {
  return FALLBACK_PLANS.map((plan) => {
    const meta = JSON.stringify(plan.meta).replace(/'/g, "''");
    return `INSERT INTO "type_definition" ("id","org_id","domain","code","label","sort_order","meta")
SELECT gen_random_uuid(), '${ORG}', 'membership_plan', '${esc(plan.code)}', '${esc(plan.label)}', ${plan.sortOrder}, '${meta}'::jsonb
WHERE NOT EXISTS (
  SELECT 1 FROM "type_definition" t
  WHERE t.org_id = '${ORG}' AND t.domain = 'membership_plan' AND t.code = '${esc(plan.code)}' AND t.deleted_at IS NULL
);`;
  }).join("\n--> statement-breakpoint\n");
}

const chunks = [
  insertDomain("application_type", APPLICATION_TYPES),
  insertDomain("application_status", APPLICATION_STATUSES),
  insertDomain("activity_kind", ACTIVITY_KINDS),
  insertDomain("entity_type", ENTITY_TYPES),
  insertDomain("industry", INDUSTRIES),
  insertDomain("membership_category", MEMBERSHIP_CATEGORIES),
  insertDomain("employee_band", EMPLOYEE_BANDS),
  insertDomain("geographic_reach", GEOGRAPHIC_REACH),
  insertDomain("yes_no_exploring", YES_NO_EXPLORING),
  insertDomain("corporate_why_join", CORPORATE_WHY_JOIN),
  insertDomain("contribute", CONTRIBUTE_OPTIONS),
  insertDomain("persona", PERSONA_OPTIONS),
  insertDomain("learn_gain", LEARN_GAIN_OPTIONS),
  insertDomain("participation", PARTICIPATION_OPTIONS),
  insertDomain("nationality", NATIONALITIES),
  insertDomain("party_kind", [
    { code: "person", label: "Person" },
    { code: "organization", label: "Organisation" },
  ]),
  insertDomain("party_rel", [{ code: "signatory_of", label: "Signatory of" }]),
  insertDomain("membership_status", [
    { code: "pending", label: "Pending" },
    { code: "active", label: "Active" },
    { code: "lapsed", label: "Lapsed" },
    { code: "cancelled", label: "Cancelled" },
  ]),
  insertDomain("generated_document_kind", [
    { code: "application_pack", label: "Application pack" },
    { code: "certificate", label: "Membership certificate" },
    { code: "receipt", label: "Payment receipt" },
  ]),
  insertDomain("document_kind", [
    { code: "signature", label: "Signature" },
    { code: "application_pack", label: "Application pack" },
  ]),
  insertMembershipPlans(),
];

process.stdout.write(chunks.join("\n--> statement-breakpoint\n") + "\n");
