import { PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { memberships, profiles } from "@/db/schema";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";
import { desc, eq } from "drizzle-orm";
import { MembersClient } from "./MembersClient";

export const dynamic = "force-dynamic";

async function getMembersByProfile() {
  try {
    const rows = await db
      .select({
        profileId: profiles.id,
        name: profiles.fullName,
        email: profiles.email,
        planCode: memberships.planCode,
        status: memberships.status,
        seatCount: memberships.seatCount,
        createdAt: memberships.createdAt,
      })
      .from(memberships)
      .leftJoin(profiles, eq(memberships.profileId, profiles.id))
      .orderBy(desc(memberships.createdAt));

    const byProfile = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        planCode: string;
        status: string;
        seatCount: number;
        membershipCount: number;
      }
    >();

    for (const row of rows) {
      if (!row.profileId) continue;
      const existing = byProfile.get(row.profileId);
      if (!existing) {
        byProfile.set(row.profileId, {
          id: row.profileId,
          name: row.name ?? "—",
          email: row.email ?? "—",
          planCode: row.planCode,
          status: row.status,
          seatCount: row.seatCount,
          membershipCount: 1,
        });
      } else {
        existing.membershipCount += 1;
        // Prefer active membership for display
        if (row.status === "active" && existing.status !== "active") {
          existing.planCode = row.planCode;
          existing.status = row.status;
          existing.seatCount = row.seatCount;
        }
      }
    }
    return [...byProfile.values()];
  } catch (error) {
    logger.error("admin.members.query_failed", { error: String(error) });
    return [];
  }
}

export default async function AdminMembersPage() {
  const [rows, plans] = await Promise.all([getMembersByProfile(), loadMembershipPlans()]);

  return (
    <div>
      <PageHero title="Manage Members" lead="Open a member record to see applications, payments, and documents." />
      <div className="p-8">
        <div className="mb-4 flex justify-end">
          <a href="/api/admin/export?entity=members" className="btn btn-outline btn-sm" download>
            <Icon name="download" size={16} /> Export CSV
          </a>
        </div>
        <MembersClient
          initial={rows.map((r) => ({
            ...r,
            planLabel: planLabel(plans, r.planCode),
          }))}
        />
      </div>
    </div>
  );
}
