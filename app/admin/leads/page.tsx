import { desc } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { EmptyState } from "@/components/ui/EmptyState";
import { db } from "@/lib/db";
import { leads } from "@/db/schema";
import { logger } from "@/lib/logger";
import { LeadsClient, type LeadRow } from "./LeadsClient";

export const dynamic = "force-dynamic";

async function getLeads(): Promise<LeadRow[]> {
  try {
    const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      type: r.type,
      message: r.message,
      status: r.status,
      createdAt: new Date(r.createdAt).toISOString(),
    }));
  } catch (error) {
    logger.error("admin.leads.query_failed", { error: String(error) });
    return [];
  }
}

export default async function AdminLeadsPage() {
  const rows = await getLeads();

  return (
    <div>
      <PageHero title="Manage Leads" lead="Triage enquiries: new, contacted, closed." />
      <div className="p-8">
        <div className="mb-4 flex justify-end">
          <a href="/api/admin/export?entity=leads" className="btn btn-outline btn-sm" download>
            Export CSV
          </a>
        </div>
        {rows.length > 0 ? (
          <LeadsClient initial={rows} />
        ) : (
          <EmptyState
            icon="envelope"
            title="No leads yet"
            description="Contact, partnership, scholarship, summit, and newsletter enquiries will appear here."
          />
        )}
      </div>
    </div>
  );
}
