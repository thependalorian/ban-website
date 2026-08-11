import Link from "next/link";
import { PageHero } from "@/components/blocks";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/Icon";
import { listResources } from "@/lib/cms";

export const dynamic = "force-dynamic";

const kindLabel: Record<string, string> = {
  publication: "Publication",
  webinar: "Webinar",
};
const kindSection: Record<string, string> = {
  publication: "publications",
  webinar: "webinars",
};

export default async function PortalResourcesPage() {
  const [publications, webinars] = await Promise.all([
    listResources("publication"),
    listResources("webinar"),
  ]);
  const resources = [...publications, ...webinars];

  return (
    <div>
      <PageHero
        title="Member Resources"
        lead="Reports, guides, and webinar recordings from the Blockchain Association of Namibia. Educational only, and never financial advice."
      />
      <div className="p-4 md:p-8">
        {resources.length === 0 ? (
          <EmptyState
            icon="book"
            title="Resources are on the way"
            description="Publications and webinar recordings will appear here as they are published."
            action={{ label: "Browse public news", href: "/news" }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => (
              <div
                key={`${r.kind}-${r.slug}`}
                className="flex flex-col rounded-box border border-base-300 bg-base-100 p-6"
              >
                <span className="label-mono text-primary">{kindLabel[r.kind] ?? r.kind}</span>
                <h3 className="mt-2 text-lg font-semibold tracking-tight">{r.title}</h3>
                <p className="mt-2 flex-grow text-sm text-base-content/70">{r.summary}</p>
                <Link
                  href={`/resources/${kindSection[r.kind] ?? r.kind}/${r.slug}`}
                  className="btn btn-ghost btn-sm -ml-2 mt-4 self-start"
                >
                  {r.kind === "webinar" ? "Watch" : "Read"}{" "}
                  <Icon name="arrowUpRight" size={16} weight="bold" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
