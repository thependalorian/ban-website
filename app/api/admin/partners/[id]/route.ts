import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { partners } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { validatePartnerFields } from "@/lib/partnerValidation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const b = await request.json();
    const { error, patch } = await validatePartnerFields(b);
    if (error) return NextResponse.json({ error }, { status: 400 });
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    const [row] = await db
      .update(partners)
      .set(patch)
      .where(and(eq(partners.id, id), isNull(partners.deletedAt)))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.partners.updated", { id });
    return NextResponse.json({ item: row });
  } catch (error) {
    logger.error("admin.partners.update_failed", { id, error: String(error) });
    return NextResponse.json({ error: "Failed to update partner." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const [row] = await db
      .update(partners)
      .set({ deletedAt: new Date() })
      .where(and(eq(partners.id, id), isNull(partners.deletedAt)))
      .returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.partners.deleted", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("admin.partners.delete_failed", { id, error: String(error) });
    return NextResponse.json({ error: "Failed to delete partner." }, { status: 500 });
  }
}
