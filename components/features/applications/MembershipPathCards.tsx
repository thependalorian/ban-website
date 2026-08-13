import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { applicationCopy } from "@/lib/copy/applications";
import { applicationPaths } from "@/lib/content";
import { formatPlanAmount, type MembershipPlan } from "@/lib/memberships/plans";

export function MembershipPathCards({
  plans,
  detailed = false,
}: {
  plans: MembershipPlan[];
  detailed?: boolean;
}) {
  const associatePlans = plans.filter((p) => p.meta.application_types.includes("associate"));
  const corporatePlans = plans.filter((p) => p.meta.application_types.includes("corporate"));

  const pathBlocks = [
    {
      path: applicationPaths.find((p) => p.id === "associate")!,
      title: applicationCopy.associatePathTitle,
      lead: applicationCopy.associatePathLead,
      cta: applicationCopy.associatePathCta,
      planList: associatePlans,
      primary: true,
    },
    {
      path: applicationPaths.find((p) => p.id === "corporate")!,
      title: applicationCopy.corporatePathTitle,
      lead: applicationCopy.corporatePathLead,
      cta: applicationCopy.corporatePathCta,
      planList: corporatePlans,
      primary: false,
    },
  ];

  function fromPrice(list: MembershipPlan[]): string | null {
    const priced = list.filter((p) => p.meta.show_price);
    if (!priced.length) return null;
    const amounts = priced.map((p) => parseFloat(p.meta.amount_nad)).filter((n) => !Number.isNaN(n));
    if (!amounts.length) return null;
    const min = Math.min(...amounts);
    return `from N$${min.toLocaleString("en-NA", { maximumFractionDigits: 0 })} · confirmed after review`;
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        {pathBlocks.map((block, i) => (
          <Reveal key={block.path.id} delay={i * 0.06}>
            <div className="flex h-full flex-col border-b border-base-300 pb-8 lg:border-0 lg:pb-0">
              <h3 className="text-xl font-semibold tracking-tight">{block.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-base-content/70">{block.lead}</p>
              {fromPrice(block.planList) ? (
                <p className="mt-3 text-sm font-medium text-base-content/80">{fromPrice(block.planList)}</p>
              ) : (
                <p className="mt-3 text-sm text-base-content/70">Membership fees are confirmed after BAN approves your application.</p>
              )}

              <Link href={block.path.href} className={`btn mt-6 self-start ${block.primary ? "btn-primary" : "btn-outline"}`}>
                {block.cta}
              </Link>

              {detailed && block.planList.length > 0 && (
                <div className="mt-8 space-y-4 border-t border-base-200 pt-6">
                  {block.planList.map((plan) => (
                    <div key={plan.code}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium">{plan.label}</span>
                        {plan.meta.featured ? <span className="text-xs text-primary">Popular</span> : null}
                      </div>
                      {plan.meta.who ? <p className="mt-1 text-xs text-base-content/65">{plan.meta.who}</p> : null}
                      {plan.meta.show_price ? (
                        <p className="mt-1 text-sm font-semibold">
                          {formatPlanAmount(plan)}
                          <span className="font-normal text-base-content/60"> / {plan.meta.cadence}</span>
                        </p>
                      ) : null}
                      {plan.meta.benefits.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {plan.meta.benefits.map((b) => (
                            <li key={b} className="flex gap-2 text-xs text-base-content/75">
                              <Icon name="check" size={16} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                              <span>{b}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-6 text-xs leading-relaxed text-base-content/70">{applicationCopy.marketingFeeNote}</p>
    </>
  );
}
