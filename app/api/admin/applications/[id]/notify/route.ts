import { NextResponse } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, memberships } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { sendFeeDueEmail, signupPayUrl } from "@/lib/email";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  try {
    const body = (await request.json().catch(() => ({}))) as { action?: string };
    const [row] = await db
      .select()
      .from(application)
      .where(and(eq(application.orgId, BAN_ORG_ID), eq(application.id, id), isNull(application.deletedAt)))
      .limit(1);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });

    const payUrl = signupPayUrl(row.contactEmail);
    if (body.action === "pay-link") {
      return NextResponse.json({ url: payUrl });
    }

    const plans = await loadMembershipPlans();
    let amount = row.proposedAmount ? Math.round(parseFloat(String(row.proposedAmount))) : 0;
    let planCode = row.planCode;
    if (row.membershipId) {
      const [m] = await db.select().from(memberships).where(eq(memberships.id, row.membershipId)).limit(1);
      if (m) {
        amount = m.amountNad;
        planCode = m.planCode;
      }
    }

    const result = await sendFeeDueEmail({
      to: row.contactEmail,
      name: `${row.contactFirstName} ${row.contactLastName}`,
      planLabel: planLabel(plans, planCode),
      amountNad: amount,
    });

    if (result.ok) {
      logger.info("admin.application.email_sent", { id });
      return NextResponse.json({ sent: true, url: payUrl });
    }
    return NextResponse.json({
      sent: false,
      reason: result.reason,
      mailto: result.mailto,
      url: payUrl,
    });
  } catch (error) {
    logger.error("admin.application.notify_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not prepare notification." }, { status: 500 });
  }
}
