import { and, asc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { partners, media } from "@/db/schema";

export type Partner = {
  id: string;
  name: string;
  url: string | null;
  logoUrl: string | null;
};

/** Partner organisations from the partners table (logo via media), ordered for display. */
export async function listPartners(): Promise<Partner[]> {
  const rows = await db
    .select({
      id: partners.id,
      name: partners.name,
      url: partners.url,
      logoUrl: media.url,
    })
    .from(partners)
    .leftJoin(media, eq(partners.logoMediaId, media.id))
    .where(isNull(partners.deletedAt))
    .orderBy(asc(partners.sortOrder), asc(partners.name));
  return rows;
}
