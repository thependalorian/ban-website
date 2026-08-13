import { notFound } from "next/navigation";
import { PageHero } from "@/components/blocks";
import { PlanForm, type PlanRow } from "@/components/features/admin/PlansClient";
import { loadMembershipPlans, planForCode } from "@/lib/memberships/plans";
import { plansCopy } from "@/lib/copy/plans";

export const dynamic = "force-dynamic";

export default async function AdminPlanEditPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const plans = await loadMembershipPlans();
  const plan = planForCode(plans, decodeURIComponent(code));
  if (!plan) notFound();

  const initial: PlanRow = {
    id: plan.id,
    code: plan.code,
    label: plan.label,
    sortOrder: plan.sortOrder,
    meta: plan.meta,
  };

  return (
    <div>
      <PageHero title={plansCopy.editTitle} lead={plan.label} />
      <div className="p-8">
        <PlanForm initial={initial} editingCode={plan.code} />
      </div>
    </div>
  );
}
