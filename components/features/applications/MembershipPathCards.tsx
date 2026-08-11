import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { applicationCopy } from "@/lib/copy/applications";
import { applicationPaths } from "@/lib/content";

export function MembershipPathCards({ detailed = false }: { detailed?: boolean }) {
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        {applicationPaths.map((path, i) => {
          const title =
            path.id === "corporate" ? applicationCopy.corporatePathTitle : applicationCopy.associatePathTitle;
          const lead =
            path.id === "corporate" ? applicationCopy.corporatePathLead : applicationCopy.associatePathLead;
          const cta =
            path.id === "corporate" ? applicationCopy.corporatePathCta : applicationCopy.associatePathCta;
          const benefits = detailed ? path.benefits : path.benefits.slice(0, 4);
          return (
            <Reveal key={path.id} delay={i * 0.06}>
              <div className="flex h-full flex-col rounded-box border border-base-300 bg-base-100 p-7">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-base-content/70">{lead}</p>

                <div className={`mt-5 grid gap-3 ${path.rates.length > 1 ? "sm:grid-cols-2" : ""}`}>
                  {path.rates.map((rate) => (
                    <div
                      key={`${rate.name}-${rate.price}`}
                      className={`rounded-box border p-3 ${
                        rate.featured ? "border-primary/40 bg-primary/5" : "border-base-200"
                      }`}
                    >
                      {rate.name ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-medium">{rate.name}</span>
                          {rate.featured ? (
                            <span className="badge badge-primary badge-sm">Popular</span>
                          ) : null}
                        </div>
                      ) : null}
                      <div className={`${rate.name ? "mt-1" : ""} flex items-baseline gap-1.5`}>
                        <span className="text-2xl font-bold tracking-tight">{rate.price}</span>
                        <span className="text-xs text-base-content/60">{rate.cadence}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {path.categories?.length ? (
                  <p className="mt-4 text-sm text-base-content/70">
                    {applicationCopy.corporateCategoriesLabel}: {path.categories.join(", ")}
                  </p>
                ) : null}

                <ul className="mt-5 flex-1 space-y-2.5">
                  {benefits.map((b) => (
                    <li key={b} className="flex gap-2.5 text-sm text-base-content/75">
                      <Icon name="check" size={18} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>

                <Link href={path.href} className={`btn mt-6 ${path.id === "associate" ? "btn-primary" : "btn-outline"}`}>
                  {cta}
                </Link>
              </div>
            </Reveal>
          );
        })}
      </div>
      <p className="mt-6 text-xs leading-relaxed text-base-content/70">{applicationCopy.marketingFeeNote}</p>
    </>
  );
}
