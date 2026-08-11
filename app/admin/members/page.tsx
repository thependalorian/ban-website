import { eq } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { DataTable } from "@/components/DataTable";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { memberships, profiles } from "@/db/schema";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

async function getMembers() {
  try {
    return await db
      .select({
        name: profiles.fullName,
        email: profiles.email,
        tier: memberships.tier,
        status: memberships.status,
      })
      .from(memberships)
      .leftJoin(profiles, eq(memberships.profileId, profiles.id))
      .orderBy(memberships.createdAt);
  } catch (error) {
    logger.error("admin.members.query_failed", { error: String(error) });
    return [];
  }
}

export default async function AdminMembersPage() {
  const rows = await getMembers();
  const data = rows.map((r) => [r.name ?? "—", r.email ?? "—", r.tier, r.status]);

  return (
    <div>
      <PageHero title="Manage Members" lead="View, edit, and manage all members of the association." />
      <div className="p-8">
        <div className="mb-4 flex justify-end">
          <a href="/api/admin/export?entity=members" className="btn btn-outline btn-sm" download>
            <Icon name="download" size={16} /> Export CSV
          </a>
        </div>
        {data.length > 0 ? (
          <DataTable columns={["Name", "Email", "Tier", "Status"]} data={data} />
        ) : (
          <p className="text-base-content/60">No members yet. New signups will appear here.</p>
        )}
      </div>
    </div>
  );
}
