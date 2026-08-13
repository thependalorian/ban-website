import Link from "next/link";
import { and, count, desc, eq, gte, inArray, isNull, sum } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { BentoCard } from "@/components/BentoCard";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { profiles, memberships, payments, leads, application } from "@/db/schema";

export const dynamic = "force-dynamic";

function formatNad(nad: number): string {
  return `N$ ${nad.toLocaleString("en-NA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default async function AdminOverviewPage() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [[activeMembers], [signups30], [revenue30], recentLeads, [openApps], [awaitingPlan]] = await Promise.all([
    db.select({ n: count() }).from(memberships).where(eq(memberships.status, "active")),
    db.select({ n: count() }).from(profiles).where(gte(profiles.createdAt, thirtyDaysAgo)),
    db
      .select({ total: sum(payments.amountNad) })
      .from(payments)
      .where(and(eq(payments.status, "paid"), gte(payments.createdAt, thirtyDaysAgo))),
    db
      .select({ id: leads.id, name: leads.name, type: leads.type, createdAt: leads.createdAt })
      .from(leads)
      .where(gte(leads.createdAt, sevenDaysAgo))
      .orderBy(desc(leads.createdAt))
      .limit(5),
    db
      .select({ n: count() })
      .from(application)
      .where(
        and(
          inArray(application.statusCode, ["submitted", "under_review", "more_info"]),
          isNull(application.deletedAt),
        ),
      ),
    db
      .select({ n: count() })
      .from(application)
      .where(
        and(
          inArray(application.statusCode, ["approved", "fee_due"]),
          isNull(application.planCode),
          isNull(application.deletedAt),
        ),
      ),
  ]);

  return (
    <div>
      <PageHero
        title="Admin Overview"
        lead="An at-a-glance overview of the association's activity."
      />
      <div className="p-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <BentoCard>
            <h3 className="text-lg font-semibold">Active Members</h3>
            <p className="text-4xl font-bold">{activeMembers.n}</p>
            <div className="flex-grow" />
            <Link href="/admin/members" className="btn btn-sm btn-ghost -ml-2 mt-4 self-start">
              Manage members <Icon name="arrow" size={16} />
            </Link>
          </BentoCard>

          <BentoCard>
            <h3 className="text-lg font-semibold">New Signups (30 days)</h3>
            <p className="text-4xl font-bold">{signups30.n}</p>
          </BentoCard>

          <BentoCard>
            <h3 className="text-lg font-semibold">Applications to review</h3>
            <p className="text-4xl font-bold">{openApps.n}</p>
            <div className="flex-grow" />
            <Link href="/admin/applications?view=under_review" className="btn btn-sm btn-ghost -ml-2 mt-4 self-start">
              Open applications <Icon name="arrow" size={16} />
            </Link>
          </BentoCard>

          <BentoCard>
            <h3 className="text-lg font-semibold">Awaiting plan assignment</h3>
            <p className="text-4xl font-bold">{awaitingPlan.n}</p>
            <div className="flex-grow" />
            <Link href="/admin/applications?view=awaiting_plan" className="btn btn-sm btn-ghost -ml-2 mt-4 self-start">
              Set membership offers <Icon name="arrow" size={16} />
            </Link>
          </BentoCard>

          <BentoCard>
            <h3 className="text-lg font-semibold">Revenue (30 days)</h3>
            <p className="text-4xl font-bold">{formatNad(Number(revenue30.total ?? 0))}</p>
            <div className="flex-grow" />
            <Link href="/admin/payments" className="btn btn-sm btn-ghost -ml-2 mt-4 self-start">
              View payments <Icon name="arrow" size={16} />
            </Link>
          </BentoCard>

          <BentoCard className="lg:col-span-2">
            <h3 className="text-lg font-semibold">Recent Leads (7 days)</h3>
            {recentLeads.length === 0 ? (
              <p className="mt-2 text-sm text-base-content/70">No new leads in the last 7 days.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {recentLeads.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-4 text-sm">
                    <span className="truncate font-medium">{l.name}</span>
                    <span className="flex shrink-0 items-center gap-3 text-base-content/60">
                      <span className="badge badge-ghost badge-sm capitalize">{l.type}</span>
                      {new Date(l.createdAt).toLocaleDateString("en-NA", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex-grow" />
            <Link href="/admin/leads" className="btn btn-sm btn-ghost -ml-2 mt-4 self-start">
              Manage leads <Icon name="arrow" size={16} />
            </Link>
          </BentoCard>

          <BentoCard>
            <h3 className="text-lg font-semibold">Manage Content</h3>
            <p className="mt-2 text-sm text-base-content/70">
              Update events, news, and resources.
            </p>
            <div className="flex-grow" />
            <Link href="/admin/content" className="btn btn-sm btn-primary mt-4 self-start">
              Go to content <Icon name="pencil" size={16} />
            </Link>
          </BentoCard>
        </div>
      </div>
    </div>
  );
}
