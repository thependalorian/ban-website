import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { leads } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

const STATUSES = ["new", "contacted", "closed"] as const;

// Admin triage: move a lead through new -> contacted -> closed.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const { status } = await request.json();
    if (!STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    const [row] = await db.update(leads).set({ status }).where(eq(leads.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Lead not found." }, { status: 404 });
    logger.info("admin.lead.status_updated", { id, status });
    return NextResponse.json({ lead: { id: row.id, status: row.status } });
  } catch (error) {
    logger.error("admin.lead.update_failed", { id, error: String(error) });
    return NextResponse.json({ error: "Failed to update lead." }, { status: 500 });
  }
}
