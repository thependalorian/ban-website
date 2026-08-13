import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  pgEnum,
  numeric,
  char,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";
import { BAN_ORG_ID } from "@/lib/applications/tenant";

export const roleEnum = pgEnum("role", ["member", "admin"]);
export const membershipStatusEnum = pgEnum("membership_status", [
  "pending",
  "active",
  "lapsed",
  "cancelled",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "initiated",
  "paid",
  "failed",
  "refunded",
]);
export const leadTypeEnum = pgEnum("lead_type", [
  "contact",
  "partner",
  "incubation",
  "scholarship",
  "summit",
  "newsletter",
  "event",
]);

// People with an account (members and admins).
export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  hashedPassword: text("hashed_password"),
  role: roleEnum("role").notNull().default("member"),
  orgName: text("org_name"),
  avatarMediaId: uuid("avatar_media_id"),
  preferences: jsonb("preferences").notNull().default({}),
  showInDirectory: boolean("show_in_directory").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const memberships = pgTable("memberships", {
  id: uuid("id").defaultRandom().primaryKey(),
  profileId: uuid("profile_id").references(() => profiles.id, { onDelete: "cascade" }),
  planCode: text("plan_code").notNull(),
  status: membershipStatusEnum("status").notNull().default("pending"),
  cadence: text("cadence").notNull().default("monthly"),
  amountNad: integer("amount_nad").notNull(),
  seatCount: integer("seat_count").notNull().default(1),
  reference: text("reference").notNull().unique(),
  startedAt: timestamp("started_at", { withTimezone: true }),
  renewsAt: timestamp("renews_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  membershipId: uuid("membership_id").references(() => memberships.id, { onDelete: "set null" }),
  amountNad: integer("amount_nad").notNull(),
  status: paymentStatusEnum("status").notNull().default("initiated"),
  gatewayRef: text("gateway_ref"),
  raw: jsonb("raw"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  paidAt: timestamp("paid_at", { withTimezone: true }),
});

export const leads = pgTable("leads", {
  id: uuid("id").defaultRandom().primaryKey(),
  type: leadTypeEnum("type").notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message"),
  status: text("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const media = pgTable("media", {
  id: uuid("id").defaultRandom().primaryKey(),
  bucket: text("bucket").notNull(),
  objectKey: text("object_key").notNull(),
  kind: text("kind").notNull(),
  ownerId: uuid("owner_id").references(() => profiles.id, { onDelete: "set null" }),
  mime: text("mime"),
  sizeBytes: integer("size_bytes"),
  altText: text("alt_text"),
  url: text("url"),
  width: integer("width"),
  height: integer("height"),
  visibility: text("visibility").notNull().default("public"),
  minPlanCode: text("min_plan_code"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Editable content (admin CMS: news, events, policies, …).
export const contentTypeEnum = pgEnum("content_type", [
  "news",
  "press",
  "publication",
  "webinar",
  "event",
  "policy",
  "opportunity",
]);

export const content = pgTable(
  "content",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    type: contentTypeEnum("type").notNull(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    body: text("body"),
    author: text("author"),
    published: text("published"),
    coverMediaId: uuid("cover_media_id").references(() => media.id, { onDelete: "set null" }),
    meta: jsonb("meta"),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => [
    uniqueIndex("content_type_slug_alive")
      .on(t.type, t.slug)
      .where(sql`${t.deletedAt} is null`),
  ],
);
export const team = pgTable("team", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  bio: text("bio"),
  sortOrder: integer("sort_order").notNull().default(0),
});

// Editable organisation settings (single row, id = 1).
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  data: jsonb("data").notNull().default({}),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const partners = pgTable("partners", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  url: text("url"),
  logoMediaId: uuid("logo_media_id").references(() => media.id, { onDelete: "set null" }),
  sortOrder: integer("sort_order").notNull().default(0),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

// Membership applications CRM (Wiebe: types as rows, status log, no FK/CASCADE).

export const typeDefinition = pgTable(
  "type_definition",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    domain: text("domain").notNull(),
    code: text("code").notNull(),
    label: text("label").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    meta: jsonb("meta").notNull().default({}),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("type_definition_org_domain_code_alive")
      .on(t.orgId, t.domain, t.code)
      .where(sql`${t.deletedAt} is null`),
    index("type_definition_org_domain_alive")
      .on(t.orgId, t.domain)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const application = pgTable(
  "application",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    reference: text("reference").notNull(),
    typeCode: text("type_code").notNull(),
    statusCode: text("status_code").notNull(),
    contactFirstName: text("contact_first_name").notNull(),
    contactLastName: text("contact_last_name").notNull(),
    contactEmail: text("contact_email").notNull(),
    contactPhone: text("contact_phone"),
    contactPosition: text("contact_position"),
    legalName: text("legal_name"),
    tradingName: text("trading_name"),
    registrationNumber: text("registration_number"),
    answers: jsonb("answers").notNull().default({}),
    declarationAccepted: boolean("declaration_accepted").notNull().default(false),
    signedName: text("signed_name"),
    signedAt: timestamp("signed_at", { withTimezone: true }),
    partyId: uuid("party_id"),
    profileId: uuid("profile_id"),
    membershipId: uuid("membership_id"),
    planCode: text("plan_code"),
    proposedAmount: numeric("proposed_amount", { precision: 15, scale: 2 }),
    currencyCode: char("currency_code", { length: 3 }).notNull().default("NAD"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("application_org_reference_alive")
      .on(t.orgId, t.reference)
      .where(sql`${t.deletedAt} is null`),
    index("application_org_status_alive")
      .on(t.orgId, t.statusCode)
      .where(sql`${t.deletedAt} is null`),
    index("application_org_type_alive")
      .on(t.orgId, t.typeCode)
      .where(sql`${t.deletedAt} is null`),
    index("application_org_created_alive")
      .on(t.orgId, t.createdAt)
      .where(sql`${t.deletedAt} is null`),
    index("application_org_email_alive")
      .on(t.orgId, t.contactEmail)
      .where(sql`${t.deletedAt} is null`),
    index("application_org_party_alive")
      .on(t.orgId, t.partyId)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const applicationStatusLog = pgTable(
  "application_status_log",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    applicationId: uuid("application_id").notNull(),
    fromStatusCode: text("from_status_code"),
    toStatusCode: text("to_status_code").notNull(),
    note: text("note"),
    actorId: uuid("actor_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("application_status_log_org_app").on(t.orgId, t.applicationId, t.createdAt)],
);

export const applicationDocument = pgTable(
  "application_document",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    applicationId: uuid("application_id").notNull(),
    mediaId: uuid("media_id").notNull(),
    typeCode: text("type_code").notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("application_document_org_app_alive")
      .on(t.orgId, t.applicationId)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const organization = pgTable(
  "organization",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    legalName: text("legal_name").notNull(),
    statusCode: text("status_code").notNull().default("active"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("organization_org_alive")
      .on(t.orgId)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const party = pgTable(
  "party",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    kindCode: text("kind_code").notNull(),
    statusCode: text("status_code").notNull().default("active"),
    displayName: text("display_name").notNull(),
    email: text("email"),
    phone: text("phone"),
    profileId: uuid("profile_id"),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("party_org_email_alive")
      .on(t.orgId, t.email)
      .where(sql`${t.deletedAt} is null`),
    index("party_org_kind_alive")
      .on(t.orgId, t.kindCode)
      .where(sql`${t.deletedAt} is null`),
    index("party_org_profile_alive")
      .on(t.orgId, t.profileId)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const partyParty = pgTable(
  "party_party",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    fromPartyId: uuid("from_party_id").notNull(),
    toPartyId: uuid("to_party_id").notNull(),
    relCode: text("rel_code").notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("party_party_org_from_alive")
      .on(t.orgId, t.fromPartyId, t.relCode)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const membershipStatusLog = pgTable(
  "membership_status_log",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    membershipId: uuid("membership_id").notNull(),
    fromStatusCode: text("from_status_code"),
    toStatusCode: text("to_status_code").notNull(),
    note: text("note"),
    actorId: uuid("actor_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("membership_status_log_org_membership").on(t.orgId, t.membershipId, t.createdAt)],
);

export const generatedDocument = pgTable(
  "generated_document",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    typeCode: text("type_code").notNull(),
    applicationId: uuid("application_id"),
    membershipId: uuid("membership_id"),
    partyId: uuid("party_id"),
    mediaId: uuid("media_id").notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("generated_document_org_app_alive")
      .on(t.orgId, t.applicationId, t.typeCode)
      .where(sql`${t.deletedAt} is null`),
    index("generated_document_org_membership_alive")
      .on(t.orgId, t.membershipId, t.typeCode)
      .where(sql`${t.deletedAt} is null`),
  ],
);

export const crmActivity = pgTable(
  "crm_activity",
  {
    id: uuid("id").primaryKey(),
    orgId: uuid("org_id").notNull().default(BAN_ORG_ID),
    applicationId: uuid("application_id").notNull(),
    typeCode: text("type_code").notNull(),
    body: text("body").notNull(),
    actorId: uuid("actor_id"),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("crm_activity_org_app").on(t.orgId, t.applicationId, t.createdAt)],
);

// RELATIONS

export const contentRelations = relations(content, ({ one }) => ({
  coverMedia: one(media, {
    fields: [content.coverMediaId],
    references: [media.id],
  }),
}));

export const profileRelations = relations(profiles, ({ one }) => ({
  avatar: one(media, {
    fields: [profiles.avatarMediaId],
    references: [media.id],
  }),
}));
