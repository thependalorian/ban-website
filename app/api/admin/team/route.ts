import { NextResponse } from "next/server";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { team } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { validateTeamFields } from "@/lib/teamValidation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const rows = await db.select().from(team).orderBy(asc(team.sortOrder), asc(team.name));
    return NextResponse.json({ items: rows });
  } catch (error) {
    logger.error("admin.team.list_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to load team." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const b = await request.json();
    const { error, patch } = validateTeamFields(b);
    if (error) return NextResponse.json({ error }, { status: 400 });
    if (!patch.name || !patch.role) {
      return NextResponse.json({ error: "Name and role are required." }, { status: 400 });
    }
    const [row] = await db
      .insert(team)
      .values({
        name: patch.name as string,
        role: patch.role as string,
        bio: (patch.bio as string | null) ?? null,
        sortOrder: (patch.sortOrder as number | undefined) ?? 0,
      })
      .returning();
    logger.info("admin.team.created", { id: row.id });
    return NextResponse.json({ item: row }, { status: 201 });
  } catch (error) {
    logger.error("admin.team.create_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to create team member." }, { status: 500 });
  }
}
