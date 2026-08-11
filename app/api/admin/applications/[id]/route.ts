import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog } from "@/db/schema";
import { getSessionUser, isAdmin } from "@/lib/authz";
import { getApplicationById } from "@/lib/applications/queries";
import { canTransition, isApplicationStatus } from "@/lib/applications/status";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  const row = await getApplicationById(id);
  if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ application: row });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const user = await getSessionUser();
  const { id } = await params;
  try {
    const body = (await request.json()) as { statusCode?: string; note?: string };
    const toStatus = String(body.statusCode ?? "");
    if (!isApplicationStatus(toStatus)) {
      return NextResponse.json({ error: "Unknown status." }, { status: 400 });
    }
    const row = await getApplicationById(id);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    if (!isApplicationStatus(row.statusCode)) {
      return NextResponse.json({ error: "Current status is invalid." }, { status: 409 });
    }
    if (!canTransition(row.statusCode, toStatus)) {
      return NextResponse.json({ error: `Cannot move from ${row.statusCode} to ${toStatus}.` }, { status: 409 });
    }

    await db.insert(applicationStatusLog).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId: row.id,
      fromStatusCode: row.statusCode,
      toStatusCode: toStatus,
      note: typeof body.note === "string" && body.note.trim() ? body.note.trim().slice(0, 2000) : null,
      actorId: user?.id ?? null,
    });

    const [updated] = await db
      .update(application)
      .set({ statusCode: toStatus })
      .where(eq(application.id, row.id))
      .returning();

    logger.info("application.status.changed", { id: row.id, from: row.statusCode, to: toStatus });
    return NextResponse.json({ application: updated });
  } catch (error) {
    logger.error("admin.applications.patch_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not update the application." }, { status: 500 });
  }
}
