import Link from "next/link";
import { eq } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { memberships, profiles } from "@/db/schema";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

async function getMembers() {
  try {
    return await db
      .select({
        id: profiles.id,
        name: profiles.fullName,
        email: profiles.email,
        membershipId: memberships.id,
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

  return (
    <div>
      <PageHero title="Manage Members" lead="Open a member record to see applications, payments, and documents." />
      <div className="p-8">
        <div className="mb-4 flex justify-end">
          <a href="/api/admin/export?entity=members" className="btn btn-outline btn-sm" download>
            <Icon name="download" size={16} /> Export CSV
          </a>
        </div>
        {rows.length > 0 ? (
          <div className="overflow-x-auto rounded-box border border-base-300">
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Tier</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.membershipId}>
                    <td>{row.name ?? "—"}</td>
                    <td>{row.email ?? "—"}</td>
                    <td>{row.tier}</td>
                    <td>{row.status}</td>
                    <td>
                      {row.id ? (
                        <Link href={`/admin/members/${row.id}`} className="link link-primary">
                          Open 360
                        </Link>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-base-content/60">No members yet. Approved applications will appear here after convert.</p>
        )}
      </div>
    </div>
  );
}
