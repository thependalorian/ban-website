import { and, desc, ilike, isNotNull, like, sql } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { MediaClient, type MediaRow } from "./MediaClient";
import { db } from "@/lib/db";
import { media, content, profiles, partners } from "@/db/schema";
import { requireAdmin } from "@/lib/authz";
import { loadMembershipPlans } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; type?: string; page?: string }>;
}) {
  await requireAdmin();
  const plans = await loadMembershipPlans();
  const planOptions = plans.map((p) => ({ code: p.code, label: p.label }));
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const search = sp.search ?? "";
  const type = sp.type ?? "all";

  let items: MediaRow[] = [];
  let totalPages = 1;
  try {
    const where = [];
    if (search) where.push(ilike(media.altText, `%${search}%`));
    if (type === "image") where.push(like(media.mime, "image/%"));
    else if (type === "document") where.push(like(media.mime, "application/%"));
    const clause = where.length ? and(...where) : undefined;

    const [rows, countRows, covers, avatars, logos] = await Promise.all([
      db.select().from(media).where(clause).orderBy(desc(media.createdAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
      db.select({ n: sql<number>`count(*)::int` }).from(media).where(clause),
      db.select({ mediaId: content.coverMediaId, id: content.id, title: content.title }).from(content).where(isNotNull(content.coverMediaId)),
      db.select({ mediaId: profiles.avatarMediaId, name: profiles.fullName }).from(profiles).where(isNotNull(profiles.avatarMediaId)),
      db.select({ mediaId: partners.logoMediaId, name: partners.name }).from(partners).where(isNotNull(partners.logoMediaId)),
    ]);

    const usage = new Map<string, { label: string; href?: string }[]>();
    const add = (id: string | null, e: { label: string; href?: string }) => {
      if (!id) return;
      usage.set(id, [...(usage.get(id) ?? []), e]);
    };
    covers.forEach((c) => add(c.mediaId, { label: `Cover: ${c.title}`, href: `/admin/content/${c.id}/edit` }));
    avatars.forEach((a) => add(a.mediaId, { label: `Avatar: ${a.name}` }));
    logos.forEach((l) => add(l.mediaId, { label: `Partner: ${l.name}` }));

    totalPages = Math.max(1, Math.ceil((countRows[0]?.n ?? 0) / PAGE_SIZE));
    items = rows.map((r) => ({
      id: r.id,
      url: r.url,
      altText: r.altText,
      kind: r.kind,
      mime: r.mime,
      sizeBytes: r.sizeBytes,
      width: r.width,
      height: r.height,
      visibility: r.visibility,
      minPlanCode: r.minPlanCode,
      createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : null,
      usedBy: usage.get(r.id) ?? [],
    }));
  } catch (error) {
    logger.error("admin.media.load_failed", { error: String(error) });
  }

  return (
    <div>
      <PageHero title="Media Library" lead="Upload, search, edit, replace, and reuse assets. See where each is used." />
      <div className="p-8">
        <MediaClient initialData={items} totalPages={totalPages} currentPage={page} planOptions={planOptions} />
      </div>
    </div>
  );
}
