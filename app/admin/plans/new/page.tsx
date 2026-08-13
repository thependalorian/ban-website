import { PageHero } from "@/components/blocks";
import { PlanForm } from "@/components/features/admin/PlansClient";
import { plansCopy } from "@/lib/copy/plans";

export default function AdminPlanNewPage() {
  return (
    <div>
      <PageHero title={plansCopy.createTitle} lead={plansCopy.lead} />
      <div className="p-8">
        <PlanForm />
      </div>
    </div>
  );
}
