import { PageHero } from "@/components/blocks";
import { PlansList, type PlanRow } from "@/components/features/admin/PlansClient";
import { loadMembershipPlans, parsePlanMeta } from "@/lib/memberships/plans";
import { plansCopy } from "@/lib/copy/plans";
import { db } from "@/lib/db";
import { memberships, typeDefinition } from "@/db/schema";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { MEMBERSHIP_PLAN_DOMAIN } from "@/lib/memberships/plans";
import { and, eq, isNotNull, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  const [plans, usageRows, archived] = await Promise.all([
    loadMembershipPlans(),
    db
      .select({
        planCode: memberships.planCode,
        status: memberships.status,
        n: sql<number>`count(*)::int`,
      })
      .from(memberships)
      .groupBy(memberships.planCode, memberships.status),
    db
      .select({
        id: typeDefinition.id,
        code: typeDefinition.code,
        label: typeDefinition.label,
        sortOrder: typeDefinition.sortOrder,
        meta: typeDefinition.meta,
      })
      .from(typeDefinition)
      .where(
        and(
          eq(typeDefinition.orgId, BAN_ORG_ID),
          eq(typeDefinition.domain, MEMBERSHIP_PLAN_DOMAIN),
          isNotNull(typeDefinition.deletedAt),
        ),
      ),
  ]);

  const usage = new Map<string, { pending: number; active: number; lapsed: number }>();
  for (const row of usageRows) {
    const cur = usage.get(row.planCode) ?? { pending: 0, active: 0, lapsed: 0 };
    if (row.status === "pending") cur.pending = row.n;
    if (row.status === "active") cur.active = row.n;
    if (row.status === "lapsed") cur.lapsed = row.n;
    usage.set(row.planCode, cur);
  }

  const initial: PlanRow[] = plans.map((p) => ({
    id: p.id,
    code: p.code,
    label: p.label,
    sortOrder: p.sortOrder,
    meta: p.meta,
    usage: usage.get(p.code) ?? { pending: 0, active: 0, lapsed: 0 },
  }));

  const archivedRows: PlanRow[] = archived.map((p) => ({
    id: p.id,
    code: p.code,
    label: p.label,
    sortOrder: p.sortOrder,
    meta: parsePlanMeta(p.meta),
    usage: usage.get(p.code) ?? { pending: 0, active: 0, lapsed: 0 },
  }));

  return (
    <div>
      <PageHero title={plansCopy.title} lead={plansCopy.lead} />
      <div className="p-8">
        <PlansList initial={initial} archived={archivedRows} />
      </div>
    </div>
  );
}
