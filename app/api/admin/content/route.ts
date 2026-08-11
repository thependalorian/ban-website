import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { content } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { CONTENT_TYPES, type ContentType, slugify, validateContentFields } from "@/lib/contentValidation";
import { logger } from "@/lib/logger";

// READ (list all content, newest first)
export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const rows = await db.select().from(content).orderBy(desc(content.createdAt));
    return NextResponse.json({ items: rows });
  } catch (error) {
    logger.error("admin.content.list_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to load content." }, { status: 500 });
  }
}

// CREATE
export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await request.json();
    const type = b.type as ContentType;
    if (!CONTENT_TYPES.includes(type)) {
      return NextResponse.json({ error: "Invalid content type." }, { status: 400 });
    }
    const { error, patch } = await validateContentFields(b, [
      "title",
      "summary",
      "body",
      "author",
      "published",
      "isPublished",
      "coverMediaId",
      "meta",
    ]);
    if (error) return NextResponse.json({ error }, { status: 400 });
    if (!patch.title) return NextResponse.json({ error: "A title is required." }, { status: 400 });

    const [row] = await db
      .insert(content)
      .values({
        type,
        slug: b.slug ? slugify(String(b.slug)).slice(0, 200) : slugify(String(patch.title)).slice(0, 200),
        title: String(patch.title),
        summary: (patch.summary as string | null) ?? null,
        body: (patch.body as string | null) ?? null,
        author: (patch.author as string | null) ?? "BAN",
        published: (patch.published as string) ?? "",
        coverMediaId: (patch.coverMediaId as string | null) ?? null,
        isPublished: (patch.isPublished as boolean | undefined) ?? true,
        meta: (patch.meta as Record<string, string> | null) ?? null,
      })
      .returning();
    logger.info("admin.content.created", { id: row.id, type });
    return NextResponse.json({ item: row }, { status: 201 });
  } catch (error) {
    logger.error("admin.content.create_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to create content." }, { status: 500 });
  }
}
