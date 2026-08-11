import {
  pgTable,
  uuid,
  text,
  timestamp,
  integer,
  boolean,
  jsonb,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

export const roleEnum = pgEnum("role", ["member", "admin"]);
export const tierEnum = pgEnum("tier", ["student", "individual", "corporate"]);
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
  tier: tierEnum("tier").notNull(),
  status: membershipStatusEnum("status").notNull().default("pending"),
  cadence: text("cadence").notNull().default("monthly"),
  amountNad: integer("amount_nad").notNull(),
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
  minTier: tierEnum("min_tier"),
  status: text("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// Editable content (seeded from lib/content.ts; CMS-editable later).
export const contentTypeEnum = pgEnum("content_type", [
  "news",
  "press",
  "publication",
  "webinar",
  "event",
  "policy",
  "opportunity",
]);

export const content = pgTable("content", {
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
});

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
});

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
