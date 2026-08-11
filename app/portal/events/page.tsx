import Link from "next/link";
import { PageHero } from "@/components/blocks";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/Icon";
import { listEvents } from "@/lib/cms";

export const dynamic = "force-dynamic";

export default async function PortalEventsPage() {
  const events = await listEvents();

  return (
    <div>
      <PageHero
        title="Member Events"
        lead="Summits, workshops, and networking sessions across Namibia's blockchain ecosystem."
      />
      <div className="p-4 md:p-8">
        {events.length === 0 ? (
          <EmptyState
            icon="calendar"
            title="No events scheduled yet"
            description="Upcoming events and workshops will be listed here. Keep an eye on this space."
            action={{ label: "See all events", href: "/events" }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {events.map((e) => (
              <Link
                key={e.slug}
                href={e.href}
                className="group grid gap-4 rounded-box border border-base-300 bg-base-100 p-6 transition-colors hover:border-primary/40 md:grid-cols-[1fr_auto] md:items-center"
              >
                <div>
                  <span className="label-mono text-primary">{e.kind}</span>
                  <h3 className="mt-2 text-xl font-semibold tracking-tight">{e.title}</h3>
                  <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-base-content/60">
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="calendar" size={16} /> {e.when}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Icon name="pin" size={16} /> {e.where}
                    </span>
                  </div>
                </div>
                <span className="btn btn-ghost btn-sm justify-self-start md:justify-self-end">
                  View Details <Icon name="arrowUpRight" size={16} weight="bold" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
