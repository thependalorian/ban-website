import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { team } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { validateTeamFields } from "@/lib/teamValidation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const b = await request.json();
    const { error, patch } = validateTeamFields(b);
    if (error) return NextResponse.json({ error }, { status: 400 });
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    const [row] = await db.update(team).set(patch).where(eq(team.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.team.updated", { id });
    return NextResponse.json({ item: row });
  } catch (error) {
    logger.error("admin.team.update_failed", { id, error: String(error) });
    return NextResponse.json({ error: "Failed to update team member." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const [row] = await db.delete(team).where(eq(team.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("admin.team.deleted", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("admin.team.delete_failed", { id, error: String(error) });
    return NextResponse.json({ error: "Failed to delete team member." }, { status: 500 });
  }
}
