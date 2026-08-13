import { and, eq, desc, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { content, media } from "@/db/schema";
import type { Resource, Event } from "@/lib/content";

type ResourceType = "news" | "press" | "publication" | "webinar";

const selectShape = {
  id: content.id,
  type: content.type,
  slug: content.slug,
  title: content.title,
  summary: content.summary,
  body: content.body,
  author: content.author,
  published: content.published,
  meta: content.meta,
  coverUrl: media.url,
};

function toResource(r: {
  type: string;
  slug: string;
  title: string;
  summary: string | null;
  body: string | null;
  author: string | null;
  published: string | null;
  coverUrl: string | null;
}): Resource {
  return {
    title: r.title,
    slug: r.slug,
    kind: r.type as Resource["kind"],
    author: r.author ?? "BAN",
    published: r.published ?? "",
    summary: r.summary ?? "",
    body: r.body ?? "",
    coverUrl: r.coverUrl ?? null,
  };
}

const alivePublished = and(isNull(content.deletedAt), eq(content.isPublished, true));

export async function listResources(type: ResourceType): Promise<Resource[]> {
  const rows = await db
    .select(selectShape)
    .from(content)
    .leftJoin(media, eq(content.coverMediaId, media.id))
    .where(and(eq(content.type, type), alivePublished))
    .orderBy(desc(content.createdAt));
  return rows.map(toResource);
}

export async function getResource(type: ResourceType, slug: string): Promise<Resource | null> {
  const [r] = await db
    .select(selectShape)
    .from(content)
    .leftJoin(media, eq(content.coverMediaId, media.id))
    .where(and(eq(content.type, type), eq(content.slug, slug), alivePublished))
    .limit(1);
  return r ? toResource(r) : null;
}

function toEvent(r: {
  title: string;
  slug: string;
  summary: string | null;
  body: string | null;
  published: string | null;
  meta: unknown;
  coverUrl: string | null;
}): Event & { coverUrl?: string | null; past: boolean } {
  const meta = (r.meta ?? {}) as { where?: string; kind?: string; timing?: string };
  const past = meta.timing === "past";
  return {
    title: r.title,
    slug: r.slug,
    when: r.published ?? "Dates to be announced",
    where: meta.where ?? "Namibia",
    kind: meta.kind ?? "Event",
    href: `/events/${r.slug}`,
    summary: r.summary ?? "",
    body: r.body ?? "",
    coverUrl: r.coverUrl ?? null,
    past,
  };
}

export async function listEvents(): Promise<(Event & { coverUrl?: string | null; past: boolean })[]> {
  const rows = await db
    .select(selectShape)
    .from(content)
    .leftJoin(media, eq(content.coverMediaId, media.id))
    .where(and(eq(content.type, "event"), alivePublished))
    .orderBy(desc(content.createdAt));
  return rows.map(toEvent);
}

export async function listUpcomingEvents() {
  return (await listEvents()).filter((e) => !e.past);
}

export async function listPastEvents() {
  return (await listEvents()).filter((e) => e.past);
}

export async function getEvent(slug: string): Promise<(Event & { coverUrl?: string | null; past: boolean }) | null> {
  const [r] = await db
    .select(selectShape)
    .from(content)
    .leftJoin(media, eq(content.coverMediaId, media.id))
    .where(and(eq(content.type, "event"), eq(content.slug, slug), alivePublished))
    .limit(1);
  return r ? toEvent(r) : null;
}

export type Opportunity = {
  title: string;
  slug: string;
  company: string;
  location: string;
  jobType: string;
  applyUrl: string | null;
  summary: string;
  published: string;
};

export async function listOpportunities(): Promise<Opportunity[]> {
  const rows = await db
    .select({
      title: content.title,
      slug: content.slug,
      summary: content.summary,
      author: content.author,
      published: content.published,
      meta: content.meta,
    })
    .from(content)
    .where(and(eq(content.type, "opportunity"), alivePublished))
    .orderBy(desc(content.createdAt));
  return rows.map((r) => {
    const meta = (r.meta ?? {}) as { location?: string; jobType?: string; applyUrl?: string };
    return {
      title: r.title,
      slug: r.slug,
      company: r.author ?? "BAN",
      location: meta.location ?? "Namibia",
      jobType: meta.jobType ?? "Full-time",
      applyUrl: meta.applyUrl ?? null,
      summary: r.summary ?? "",
      published: r.published ?? "",
    };
  });
}

export async function getPolicy(slug: string): Promise<{ title: string; body: string; published: string } | null> {
  const [r] = await db
    .select({ title: content.title, body: content.body, published: content.published })
    .from(content)
    .where(and(eq(content.type, "policy"), eq(content.slug, slug), alivePublished))
    .limit(1);
  if (!r) return null;
  return { title: r.title, body: r.body ?? "", published: r.published ?? "" };
}
