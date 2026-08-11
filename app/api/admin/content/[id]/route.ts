import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { content } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { validateContentFields } from "@/lib/contentValidation";
import { logger } from "@/lib/logger";

// UPDATE (partial)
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
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    const [row] = await db.update(content).set(patch).where(eq(content.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.content.updated", { id });
    return NextResponse.json({ item: row });
  } catch (error) {
    logger.error("admin.content.update_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to update content." }, { status: 500 });
  }
}

// DELETE
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const [row] = await db.delete(content).where(eq(content.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.content.deleted", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("admin.content.delete_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to delete content." }, { status: 500 });
  }
}
