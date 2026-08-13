import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { content } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { slugify, validateContentFields } from "@/lib/contentValidation";
import { logger } from "@/lib/logger";

function isUniqueViolation(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "23505";
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const b = await request.json();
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
    if ("slug" in b && b.slug != null) {
      const slug = slugify(String(b.slug)).slice(0, 200);
      if (!slug) return NextResponse.json({ error: "A valid slug is required.", }, { status: 400 });
      patch.slug = slug;
    }
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    const [row] = await db
      .update(content)
      .set(patch)
      .where(and(eq(content.id, id), isNull(content.deletedAt)))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.content.updated", { id });
    return NextResponse.json({ item: row });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json({ error: "A post with this type and slug already exists." }, { status: 409 });
    }
    logger.error("admin.content.update_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to update content." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const [row] = await db
      .update(content)
      .set({ deletedAt: new Date(), isPublished: false })
      .where(and(eq(content.id, id), isNull(content.deletedAt)))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.content.deleted", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("admin.content.delete_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to delete content." }, { status: 500 });
  }
}
