import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog, crmActivity, memberships } from "@/db/schema";
import { getSessionUser, isAdmin } from "@/lib/authz";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { writeMembershipStatusLog } from "@/lib/memberships/statusLog";
import {
  activateMembershipPaid,
  parseFeeInteger,
  type ManualPayMethod,
} from "@/lib/memberships/activate";
import { loadMembershipPlans, planForCode, validatePlanForApplication } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";
import type { ApplicationTypeCode } from "@/lib/applications/catalog";

export const dynamic = "force-dynamic";

const MANUAL_METHODS: ManualPayMethod[] = ["eft", "cash", "scholarship", "waived", "other"];

async function linkedApplication(membershipId: string) {
  const [row] = await db
    .select()
    .from(application)
    .where(and(eq(application.membershipId, membershipId), isNull(application.deletedAt)))
    .limit(1);
  return row ?? null;
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const user = await getSessionUser();
  const { id } = await params;

  try {
    const body = (await request.json()) as {
      planCode?: string;
      amountNad?: string | number;
      seatCount?: number;
      status?: "lapsed" | "cancelled";
      note?: string;
    };

    const [membership] = await db.select().from(memberships).where(eq(memberships.id, id)).limit(1);
    if (!membership) return NextResponse.json({ error: "Membership not found." }, { status: 404 });

    const note = typeof body.note === "string" ? body.note.trim().slice(0, 2000) : "";
    const plans = await loadMembershipPlans();
    const app = await linkedApplication(membership.id);

    // Active/lapsed: change plan, seats, or set lapsed/cancelled
    if (body.status === "lapsed" || body.status === "cancelled") {
      if (membership.status !== "active" && membership.status !== "pending" && membership.status !== "lapsed") {
        return NextResponse.json({ error: "Cannot change status from the current state." }, { status: 409 });
      }
      if (membership.status === "pending" && body.status === "lapsed") {
        return NextResponse.json({ error: "Use cancel for pending memberships." }, { status: 409 });
      }
      await writeMembershipStatusLog({
        membershipId: membership.id,
        fromStatusCode: membership.status,
        toStatusCode: body.status,
        note: note || `Status set to ${body.status}`,
        actorId: user?.id ?? null,
      });
      const [updated] = await db
        .update(memberships)
        .set({ status: body.status })
        .where(eq(memberships.id, membership.id))
        .returning();
      if (app && body.status === "cancelled" && membership.status === "pending") {
        await db.insert(applicationStatusLog).values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          applicationId: app.id,
          fromStatusCode: app.statusCode,
          toStatusCode: "approved",
          note: note || "Pending membership cancelled; application returned to approved",
          actorId: user?.id ?? null,
        });
        await db
          .update(application)
          .set({ statusCode: "approved", membershipId: null })
          .where(eq(application.id, app.id));
        await db.insert(crmActivity).values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          applicationId: app.id,
          typeCode: "review",
          body: note || "Pending membership cancelled",
          actorId: user?.id ?? null,
        });
      }
      return NextResponse.json({ membership: updated });
    }

    const patch: Partial<typeof memberships.$inferInsert> = {};
    const activityNotes: string[] = [];

    if (body.planCode !== undefined) {
      const planCode = String(body.planCode).trim();
      if (membership.status === "pending") {
        if (app) {
          const check = validatePlanForApplication(plans, planCode, app.typeCode as ApplicationTypeCode);
          if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });
        } else if (!planForCode(plans, planCode)) {
          return NextResponse.json({ error: "Unknown membership plan." }, { status: 400 });
        }
      } else if (membership.status === "active") {
        if (!planForCode(plans, planCode)) {
          return NextResponse.json({ error: "Unknown membership plan." }, { status: 400 });
        }
      } else {
        return NextResponse.json({ error: "Plan can only be changed on pending or active memberships." }, { status: 409 });
      }
      if (planCode !== membership.planCode) {
        patch.planCode = planCode;
        activityNotes.push(`Plan changed to ${planForCode(plans, planCode)?.label ?? planCode}`);
      }
    }

    if (body.amountNad !== undefined) {
      if (membership.status !== "pending") {
        return NextResponse.json({ error: "Fee can only be changed on pending memberships." }, { status: 409 });
      }
      const amount = parseFeeInteger(body.amountNad);
      if (amount === null) return NextResponse.json({ error: "Enter a valid fee amount (0 or more)." }, { status: 400 });
      if (amount !== membership.amountNad) {
        patch.amountNad = amount;
        activityNotes.push(`Fee set to NAD ${amount}`);
      }
    }

    if (body.seatCount !== undefined) {
      const seats = Math.round(Number(body.seatCount));
      if (!Number.isFinite(seats) || seats < 1 || seats > 500) {
        return NextResponse.json({ error: "Seat count must be between 1 and 500." }, { status: 400 });
      }
      if (seats !== membership.seatCount) {
        patch.seatCount = seats;
        activityNotes.push(`Seat count set to ${seats}`);
      }
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No changes provided." }, { status: 400 });
    }

    const [updated] = await db.update(memberships).set(patch).where(eq(memberships.id, membership.id)).returning();

    await writeMembershipStatusLog({
      membershipId: membership.id,
      fromStatusCode: membership.status,
      toStatusCode: membership.status,
      note: note || activityNotes.join(". "),
      actorId: user?.id ?? null,
    });

    if (app && membership.status === "pending") {
      const appPatch: Partial<typeof application.$inferInsert> = {};
      if (patch.planCode) appPatch.planCode = patch.planCode;
      if (patch.amountNad !== undefined) appPatch.proposedAmount = Number(patch.amountNad).toFixed(2);
      if (Object.keys(appPatch).length > 0) {
        await db.update(application).set(appPatch).where(eq(application.id, app.id));
      }
      await db.insert(crmActivity).values({
        id: randomUUID(),
        orgId: BAN_ORG_ID,
        applicationId: app.id,
        typeCode: "review",
        body: note || activityNotes.join(". "),
        actorId: user?.id ?? null,
      });
    }

    logger.info("admin.membership.patched", { id: membership.id, patch: Object.keys(patch) });
    return NextResponse.json({ membership: updated });
  } catch (error) {
    logger.error("admin.membership.patch_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not update membership." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const user = await getSessionUser();
  const { id } = await params;

  try {
    const body = (await request.json()) as {
      action?: string;
      method?: string;
      amountNad?: string | number;
      note?: string;
      waived?: boolean;
    };

    const [membership] = await db.select().from(memberships).where(eq(memberships.id, id)).limit(1);
    if (!membership) return NextResponse.json({ error: "Membership not found." }, { status: 404 });

    const action = String(body.action ?? "");

    if (action === "cancel") {
      if (membership.status !== "pending") {
        return NextResponse.json({ error: "Only pending memberships can be cancelled this way." }, { status: 409 });
      }
      const note = typeof body.note === "string" ? body.note.trim().slice(0, 2000) : "Pending membership cancelled";
      await writeMembershipStatusLog({
        membershipId: membership.id,
        fromStatusCode: "pending",
        toStatusCode: "cancelled",
        note,
        actorId: user?.id ?? null,
      });
      const [updated] = await db
        .update(memberships)
        .set({ status: "cancelled" })
        .where(eq(memberships.id, membership.id))
        .returning();

      const app = await linkedApplication(membership.id);
      if (app) {
        await db.insert(applicationStatusLog).values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          applicationId: app.id,
          fromStatusCode: app.statusCode,
          toStatusCode: "approved",
          note,
          actorId: user?.id ?? null,
        });
        await db
          .update(application)
          .set({ statusCode: "approved", membershipId: null })
          .where(eq(application.id, app.id));
        await db.insert(crmActivity).values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          applicationId: app.id,
          typeCode: "review",
          body: note,
          actorId: user?.id ?? null,
        });
      }
      return NextResponse.json({ membership: updated });
    }

    if (action === "manual-pay") {
      const method = (body.method ?? "eft") as ManualPayMethod;
      if (!MANUAL_METHODS.includes(method)) {
        return NextResponse.json({ error: "Unknown payment method." }, { status: 400 });
      }
      const waived = body.waived === true || method === "waived";
      let amount = parseFeeInteger(body.amountNad !== undefined ? body.amountNad : membership.amountNad);
      if (waived) amount = 0;
      if (amount === null) {
        return NextResponse.json({ error: "Enter a valid payment amount." }, { status: 400 });
      }
      if (amount === 0 && !waived && method !== "scholarship") {
        return NextResponse.json(
          { error: "Zero amount requires waived or scholarship method." },
          { status: 400 },
        );
      }

      const result = await activateMembershipPaid({
        membershipId: membership.id,
        amountNad: amount,
        method: waived ? "waived" : method,
        note: typeof body.note === "string" ? body.note.trim().slice(0, 2000) : null,
        actorId: user?.id ?? null,
      });
      return NextResponse.json({ membership: result.membership, alreadyActive: result.alreadyActive });
    }

    return NextResponse.json({ error: "Unknown action. Use cancel or manual-pay." }, { status: 400 });
  } catch (error) {
    logger.error("admin.membership.post_failed", { error: String(error) });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not update membership." },
      { status: 500 },
    );
  }
}
