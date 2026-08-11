import { PageHero } from "@/components/blocks";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/Icon";
import { listOpportunities } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function PortalOpportunitiesPage() {
  const opportunities = await listOpportunities();

  return (
    <div>
      <PageHero
        title="Opportunities"
        lead="Roles and openings across Namibia's blockchain ecosystem, shared with members first."
      />
      <div className="p-4 md:p-8">
        {opportunities.length === 0 ? (
          <EmptyState
            icon="briefcase"
            title="No open roles right now"
            description="New opportunities from member organisations are posted here. Check back soon or reach out if you are hiring."
            action={{ label: "Contact BAN", href: "/contact" }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {opportunities.map((o) => (
              <div
                key={o.slug}
                className="grid gap-4 rounded-box border border-base-300 bg-base-100 p-6 md:grid-cols-[1fr_auto] md:items-center"
              >
                <div>
                  <h3 className="text-xl font-semibold tracking-tight">{o.title}</h3>
                  <p className="mt-1 text-sm font-medium text-primary">{o.company}</p>
                  {o.summary ? (
                    <p className="mt-2 text-sm text-base-content/70">{o.summary}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-base-content/60">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="pin" size={16} /> {o.location}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="briefcase" size={16} /> {o.jobType}
                    </span>
                  </div>
                </div>
                {o.applyUrl ? (
                  <a
                    href={o.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary btn-sm justify-self-start rounded-full md:justify-self-end"
                  >
                    Apply <Icon name="arrowUpRight" size={16} weight="bold" />
                  </a>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
