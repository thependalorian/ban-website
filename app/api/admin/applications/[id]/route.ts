import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog, crmActivity, payments } from "@/db/schema";
import { getSessionUser, isAdmin } from "@/lib/authz";
import { getApplicationById } from "@/lib/applications/queries";
import { canTransition, isApplicationStatus } from "@/lib/applications/status";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { logger } from "@/lib/logger";
import { loadMembershipPlans, validatePlanForApplication } from "@/lib/memberships/plans";
import { parseFeeAmount } from "@/lib/memberships/activate";
import type { ApplicationTypeCode } from "@/lib/applications/catalog";
import type { ApplicationAnswers } from "@/lib/applications/types";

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
    const body = (await request.json()) as {
      statusCode?: string;
      note?: string;
      planCode?: string;
      proposedAmount?: string | number;
      answers?: ApplicationAnswers;
    };

    const row = await getApplicationById(id);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });

    const patch: Partial<typeof application.$inferInsert> = {};
    const activityNotes: string[] = [];

    if (body.planCode !== undefined || body.proposedAmount !== undefined) {
      if (row.membershipId) {
        return NextResponse.json(
          { error: "Edit plan/fee on the pending membership instead." },
          { status: 409 },
        );
      }
      const plans = await loadMembershipPlans();
      const planCode = body.planCode !== undefined ? String(body.planCode).trim() : row.planCode;
      const amount =
        body.proposedAmount !== undefined
          ? parseFeeAmount(body.proposedAmount)
          : row.proposedAmount
            ? String(row.proposedAmount)
            : null;

      if (!planCode) return NextResponse.json({ error: "Select a membership plan." }, { status: 400 });
      if (amount === null) return NextResponse.json({ error: "Enter a valid fee amount (0 or more)." }, { status: 400 });

      const check = validatePlanForApplication(plans, planCode, row.typeCode as ApplicationTypeCode);
      if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });

      if (planCode !== row.planCode) {
        patch.planCode = planCode;
        activityNotes.push(`Plan set to ${check.plan.label} (${planCode})`);
      }
      if (amount !== (row.proposedAmount ? String(row.proposedAmount) : null)) {
        patch.proposedAmount = amount;
        activityNotes.push(`Fee set to NAD ${amount}`);
      }
    }

    if (body.answers !== undefined && body.answers && typeof body.answers === "object") {
      const merged = { ...((row.answers ?? {}) as ApplicationAnswers), ...body.answers };
      patch.answers = merged;
      activityNotes.push("Application answers updated by admin");
    }

    if (body.statusCode !== undefined) {
      const toStatus = String(body.statusCode);
      if (!isApplicationStatus(toStatus)) {
        return NextResponse.json({ error: "Unknown status." }, { status: 400 });
      }
      if (toStatus === "activated") {
        if (!row.membershipId) {
          return NextResponse.json(
            { error: "Convert and record payment before activating." },
            { status: 409 },
          );
        }
        const [paid] = await db
          .select({ id: payments.id })
          .from(payments)
          .where(and(eq(payments.membershipId, row.membershipId), eq(payments.status, "paid")))
          .limit(1);
        if (!paid) {
          return NextResponse.json(
            { error: "Activation requires a paid payment or Record manual payment." },
            { status: 409 },
          );
        }
      }
      if (!isApplicationStatus(row.statusCode)) {
        return NextResponse.json({ error: "Current status is invalid." }, { status: 409 });
      }
      if (!canTransition(row.statusCode, toStatus) && toStatus !== "activated") {
        return NextResponse.json({ error: `Cannot move from ${row.statusCode} to ${toStatus}.` }, { status: 409 });
      }
      // activated only allowed when paid (checked above), not via canTransition
      if (toStatus === "activated" && row.statusCode !== "fee_due" && row.statusCode !== "approved") {
        return NextResponse.json({ error: `Cannot move from ${row.statusCode} to activated.` }, { status: 409 });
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

      patch.statusCode = toStatus;
      logger.info("application.status.changed", { id: row.id, from: row.statusCode, to: toStatus });
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No changes provided." }, { status: 400 });
    }

    const [updated] = await db.update(application).set(patch).where(eq(application.id, row.id)).returning();

    if (activityNotes.length > 0) {
      await db.insert(crmActivity).values({
        id: randomUUID(),
        orgId: BAN_ORG_ID,
        applicationId: row.id,
        typeCode: "review",
        body: activityNotes.join(". "),
        actorId: user?.id ?? null,
      });
    }

    return NextResponse.json({ application: updated });
  } catch (error) {
    logger.error("admin.applications.patch_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not update the application." }, { status: 500 });
  }
}
