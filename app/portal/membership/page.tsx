import { desc, eq } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { DataTable } from "@/components/DataTable";
import { db } from "@/lib/db";
import { payments, memberships } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { loadMembership } from "@/lib/account";

export const dynamic = "force-dynamic";

const tierLabel: Record<string, string> = {
  student: "Student",
  individual: "Individual",
  corporate: "Corporate",
};

async function paymentRows(profileId: string) {
  try {
    const rows = await db
      .select({
        createdAt: payments.createdAt,
        amount: payments.amountNad,
        status: payments.status,
        ref: payments.gatewayRef,
      })
      .from(payments)
      .innerJoin(memberships, eq(payments.membershipId, memberships.id))
      .where(eq(memberships.profileId, profileId))
      .orderBy(desc(payments.createdAt))
      .limit(24);
    return rows.map((r) => [
      new Date(r.createdAt).toISOString().slice(0, 10),
      `N$ ${r.amount}`,
      r.status,
      r.ref ?? "—",
    ]);
  } catch {
    return [];
  }
}

export default async function PortalMembershipPage() {
  const [user, membership] = await Promise.all([getSessionUser(), loadMembership()]);
  const history = user?.id ? await paymentRows(user.id) : [];
  const renews = membership?.renewsAt ? new Date(membership.renewsAt).toLocaleDateString() : null;

  return (
    <div>
      <PageHero title="My Membership" lead="Manage your membership details and view your payment history." />
      <div className="space-y-8 p-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-box border border-base-300 bg-base-100 p-6">
            <h3 className="text-lg font-semibold">Current plan</h3>
            <p className="mt-2 text-base-content/70">
              {membership ? (
                <>You are on the <span className="font-semibold text-primary">{tierLabel[membership.tier] ?? membership.tier}</span> plan.</>
              ) : (
                <>You do not have an active plan yet.</>
              )}
            </p>
          </div>
          <div className="rounded-box border border-base-300 bg-base-100 p-6">
            <h3 className="text-lg font-semibold">Membership status</h3>
            <p className="mt-2 text-base-content/70">
              {membership ? (
                <>
                  Your membership is <span className="font-semibold capitalize text-success">{membership.status}</span>
                  {renews ? <> and renews on <span className="font-semibold">{renews}</span></> : null}.
                </>
              ) : (
                <>No membership on record.</>
              )}
            </p>
          </div>
        </div>
        <div>
          <h3 className="mb-4 text-lg font-semibold">Payment history</h3>
          {history.length > 0 ? (
            <DataTable columns={["Date", "Amount", "Status", "Reference"]} data={history} />
          ) : (
            <p className="text-base-content/60">No payments recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
