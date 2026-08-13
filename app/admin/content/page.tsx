import { and, desc, isNull } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { RowDelete } from "@/components/RowDelete";
import { db } from "@/lib/db";
import { content } from "@/db/schema";
import { logger } from "@/lib/logger";
import Link from "next/link";

export const dynamic = "force-dynamic";

async function load() {
  try {
    return await db
      .select()
      .from(content)
      .where(isNull(content.deletedAt))
      .orderBy(desc(content.createdAt));
  } catch (error) {
    logger.error("admin.content.list_failed", { error: String(error) });
    return [];
  }
}

export default async function AdminContentPage() {
  const rows = await load();
  return (
    <div>
      <PageHero title="Manage Content" lead="Create and edit news, press, publications, webinars, events, and policies." />
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between">
          <p className="text-sm text-base-content/60">{rows.length} items</p>
          <Link href="/admin/content/new" className="btn btn-primary btn-sm">
            <Icon name="arrow" size={16} weight="bold" /> New content
          </Link>
        </div>
        {rows.length === 0 ? (
          <p className="text-base-content/60">No content yet. Create your first item.</p>
        ) : (
          <div className="overflow-x-auto rounded-box border border-base-300">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <span className="badge badge-ghost badge-sm">{r.type}</span>
                    </td>
                    <td className="font-medium">{r.title}</td>
                    <td className="text-base-content/60">{r.published}</td>
                    <td>
                      {r.isPublished ? (
                        <span className="badge badge-success badge-sm badge-outline">Published</span>
                      ) : (
                        <span className="badge badge-ghost badge-sm">Draft</span>
                      )}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/content/${r.id}/edit`} className="btn btn-ghost btn-xs">
                          Edit
                        </Link>
                        <RowDelete url={`/api/admin/content/${r.id}`} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
