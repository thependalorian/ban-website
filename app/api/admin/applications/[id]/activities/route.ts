import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/lib/db";
import { crmActivity } from "@/db/schema";
import { getSessionUser, isAdmin } from "@/lib/authz";
import { getApplicationById, listActivities } from "@/lib/applications/queries";
import { loadApplicationCatalog } from "@/lib/applications/typeCatalog";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  if (!(await getApplicationById(id))) return NextResponse.json({ error: "Not found." }, { status: 404 });
  const rows = await listActivities(id);
  return NextResponse.json({ activities: rows });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const user = await getSessionUser();
  const { id } = await params;
  try {
    if (!(await getApplicationById(id))) return NextResponse.json({ error: "Not found." }, { status: 404 });
    const body = (await request.json()) as { typeCode?: string; body?: string };
    const typeCode = String(body.typeCode ?? "note");
    const text = String(body.body ?? "").trim();
    const catalog = await loadApplicationCatalog();
    if (!catalog.activityKinds.some((k) => k.code === typeCode)) {
      return NextResponse.json({ error: "Unknown activity type." }, { status: 400 });
    }
    if (text.length < 2 || text.length > 4000) {
      return NextResponse.json({ error: "Please enter a note between 2 and 4000 characters." }, { status: 400 });
    }
    const [row] = await db
      .insert(crmActivity)
      .values({
        id: randomUUID(),
        orgId: BAN_ORG_ID,
        applicationId: id,
        typeCode,
        body: text,
        actorId: user?.id ?? null,
      })
      .returning();
    logger.info("application.activity.added", { id, typeCode });
    return NextResponse.json({ activity: row }, { status: 201 });
  } catch (error) {
    logger.error("admin.applications.activity_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not add the note." }, { status: 500 });
  }
}
