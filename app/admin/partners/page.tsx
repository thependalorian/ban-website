import { asc, eq, isNull } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { db } from "@/lib/db";
import { media, partners } from "@/db/schema";
import { PartnersClient } from "./PartnersClient";

export const dynamic = "force-dynamic";

export default async function AdminPartnersPage() {
  const rows = await db
    .select({
      id: partners.id,
      name: partners.name,
      url: partners.url,
      logoMediaId: partners.logoMediaId,
      sortOrder: partners.sortOrder,
      logoUrl: media.url,
    })
    .from(partners)
    .leftJoin(media, eq(partners.logoMediaId, media.id))
    .where(isNull(partners.deletedAt))
    .orderBy(asc(partners.sortOrder), asc(partners.name));

  return (
    <div>
      <PageHero
        title="Manage Partners"
        lead="Organisations shown on the homepage and membership partner wall. Upload logos via Media first."
      />
      <div className="p-8">
        <PartnersClient initial={rows} />
      </div>
    </div>
  );
}
