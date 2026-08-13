import { desc, eq } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { DataTable } from "@/components/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { db } from "@/lib/db";
import { payments, memberships, profiles } from "@/db/schema";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";

export const dynamic = "force-dynamic";

function formatNad(nad: number): string {
  return `N$ ${nad.toLocaleString("en-NA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function AdminPaymentsPage() {
  const plans = await loadMembershipPlans();
  const rows = await db
    .select({
      ref: payments.gatewayRef,
      member: profiles.fullName,
      planCode: memberships.planCode,
      amount: payments.amountNad,
      status: payments.status,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .leftJoin(memberships, eq(payments.membershipId, memberships.id))
    .leftJoin(profiles, eq(memberships.profileId, profiles.id))
    .orderBy(desc(payments.createdAt))
    .limit(200);

  const data = rows.map((r) => [
    r.ref ?? "n/a",
    r.member ?? "Unknown",
    planLabel(plans, r.planCode),
    formatNad(r.amount),
    r.status,
    new Date(r.createdAt).toLocaleDateString("en-NA", { year: "numeric", month: "short", day: "numeric" }),
  ]);

  return (
    <div>
      <PageHero title="Manage Payments" lead="Payments and subscriptions recorded from the Adumo gateway." />
      <div className="p-8">
        <div className="mb-4 flex justify-end">
          <a href="/api/admin/export?entity=payments" className="btn btn-outline btn-sm" download>
            Export CSV
          </a>
        </div>
        {data.length === 0 ? (
          <EmptyState
            icon="credit-card"
            title="No payments yet"
            description="Membership payments processed through the gateway will appear here. Open fee-due applications to convert or record a manual payment."
            action={{ label: "View fee-due applications", href: "/admin/applications?view=fee_due" }}
          />
        ) : (
          <DataTable
            columns={["Reference", "Member", "Plan", "Amount", "Status", "Date"]}
            data={data}
          />
        )}
      </div>
    </div>
  );
}
