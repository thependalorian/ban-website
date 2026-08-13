import { notFound } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { ContentEditor } from "@/components/ContentEditor";
import { db } from "@/lib/db";
import { content, media } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function EditContentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [row] = await db
    .select()
    .from(content)
    .where(and(eq(content.id, id), isNull(content.deletedAt)))
    .limit(1);
  if (!row) notFound();

  let cover = null as { id: string; url: string; altText?: string | null } | null;
  if (row.coverMediaId) {
    const [m] = await db.select().from(media).where(eq(media.id, row.coverMediaId)).limit(1);
    if (m?.url) cover = { id: m.id, url: m.url, altText: m.altText };
  }

  return (
    <div>
      <PageHero title="Edit content" lead={row.title} />
      <div className="p-8">
        <ContentEditor
          initial={{
            id: row.id,
            type: row.type,
            title: row.title,
            slug: row.slug,
            summary: row.summary ?? "",
            body: row.body ?? "",
            author: row.author ?? "BAN",
            published: row.published ?? "",
            isPublished: row.isPublished,
            cover,
            meta: (row.meta as Record<string, string> | null) ?? undefined,
          }}
        />
      </div>
    </div>
  );
}
