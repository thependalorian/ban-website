import { PageHero } from "@/components/blocks";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/Icon";
import { listApplications } from "@/lib/applications/queries";
import { logger } from "@/lib/logger";
import { ApplicationsClient } from "./ApplicationsClient";

export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage() {
  let rows: Awaited<ReturnType<typeof listApplications>> = [];
  try {
    rows = await listApplications({});
  } catch (error) {
    logger.error("admin.applications.query_failed", { error: String(error) });
  }

  return (
    <div>
      <PageHero title="Membership applications" lead="Review Corporate and Associate applications, documents, and status." />
      <div className="p-8">
        <div className="mb-4 flex justify-end">
          <a href="/api/admin/export?entity=applications" className="btn btn-outline btn-sm" download>
            <Icon name="download" size={16} /> Export CSV
          </a>
        </div>
        {rows.length > 0 ? (
          <ApplicationsClient
            initial={rows.map((r) => ({
              id: r.id,
              reference: r.reference,
              typeCode: r.typeCode,
              statusCode: r.statusCode,
              name: r.legalName || `${r.contactFirstName} ${r.contactLastName}`,
              email: r.contactEmail,
              createdAt: new Date(r.createdAt).toISOString(),
            }))}
          />
        ) : (
          <EmptyState
            icon="file"
            title="No applications yet"
            description="Corporate and Associate applications submitted on the public site will appear here."
          />
        )}
      </div>
    </div>
  );
}
