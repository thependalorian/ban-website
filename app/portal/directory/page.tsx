import Image from "next/image";
import { PageHero } from "@/components/blocks";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/Icon";
import { listDirectory } from "@/lib/members";

export const dynamic = "force-dynamic";

const tierLabel: Record<string, string> = {
  student: "Student",
  individual: "Individual",
  corporate: "Corporate",
};

export default async function PortalDirectoryPage() {
  const members = await listDirectory();

  return (
    <div>
      <PageHero
        title="Member Directory"
        lead="Connect with fellow members of Namibia's blockchain community."
      />
      <div className="p-4 md:p-8">
        {members.length === 0 ? (
          <EmptyState
            icon="users"
            title="The directory is filling up"
            description="Members appear here once they opt in from their settings. Enable directory visibility to be listed."
            action={{ label: "Update your settings", href: "/portal/settings" }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-4 rounded-box border border-base-300 bg-base-100 p-5"
              >
                <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary">
                  {m.avatarUrl ? (
                    <Image src={m.avatarUrl} alt={m.name} width={48} height={48} className="size-12 object-cover" unoptimized />
                  ) : (
                    <Icon name="user" size={22} />
                  )}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-semibold tracking-tight">{m.name}</h3>
                  {m.org ? (
                    <p className="truncate text-sm text-base-content/60">{m.org}</p>
                  ) : null}
                  <span className="mt-1 inline-block rounded-full bg-base-200 px-2 py-0.5 text-xs font-medium text-base-content/70">
                    {tierLabel[m.tier] ?? m.tier}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
