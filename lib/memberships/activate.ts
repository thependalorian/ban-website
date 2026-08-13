import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  application,
  applicationStatusLog,
  crmActivity,
  memberships,
  payments,
  profiles,
} from "@/db/schema";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { writeMembershipStatusLog } from "@/lib/memberships/statusLog";
import { ensureCertificate, ensureReceipt } from "@/lib/applications/generatedDocs";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";

export type ManualPayMethod = "eft" | "cash" | "scholarship" | "waived" | "other";
export { parseFeeAmount, parseFeeInteger } from "@/lib/memberships/fee";


export async function activateMembershipPaid(input: {
  membershipId: string;
  amountNad: number;
  method: ManualPayMethod | "adumo";
  note?: string | null;
  actorId?: string | null;
  gatewayRef?: string | null;
}) {
  const [membership] = await db.select().from(memberships).where(eq(memberships.id, input.membershipId)).limit(1);
  if (!membership) throw new Error("Membership not found.");
  if (membership.status === "active") {
    return { membership, alreadyActive: true as const };
  }
  if (membership.status !== "pending") {
    throw new Error("Only pending memberships can be activated via payment.");
  }

  const paymentId = randomUUID();
  const gatewayRef = input.gatewayRef ?? `MANUAL-${paymentId.slice(0, 8)}`;
  await db.insert(payments).values({
    id: paymentId,
    membershipId: membership.id,
    amountNad: input.amountNad,
    status: "paid",
    gatewayRef,
    raw: {
      source: input.method === "adumo" ? "adumo" : "manual",
      method: input.method,
      note: input.note ?? null,
      actorId: input.actorId ?? null,
    },
    paidAt: new Date(),
  });

  await writeMembershipStatusLog({
    membershipId: membership.id,
    fromStatusCode: membership.status,
    toStatusCode: "active",
    note:
      input.note?.trim() ||
      (input.method === "adumo"
        ? "Payment confirmed by Adumo"
        : `Manual payment recorded (${input.method}), NAD ${input.amountNad}`),
    actorId: input.actorId ?? null,
  });

  const [updated] = await db
    .update(memberships)
    .set({ status: "active", startedAt: new Date(), amountNad: input.amountNad })
    .where(eq(memberships.id, membership.id))
    .returning();

  const [linkedApp] = await db
    .select()
    .from(application)
    .where(and(eq(application.membershipId, membership.id)))
    .limit(1);

  if (linkedApp && linkedApp.statusCode !== "activated") {
    await db.insert(applicationStatusLog).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId: linkedApp.id,
      fromStatusCode: linkedApp.statusCode,
      toStatusCode: "activated",
      note: input.note?.trim() || "Membership activated after payment",
      actorId: input.actorId ?? null,
    });
    await db.update(application).set({ statusCode: "activated" }).where(eq(application.id, linkedApp.id));
    await db.insert(crmActivity).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId: linkedApp.id,
      typeCode: "review",
      body: `Membership activated (${input.method}), NAD ${input.amountNad}`,
      actorId: input.actorId ?? null,
    });
  }

  const [profile] = membership.profileId
    ? await db.select().from(profiles).where(eq(profiles.id, membership.profileId)).limit(1)
    : [];
  const memberName = profile?.fullName ?? "Member";
  const joinDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const plans = await loadMembershipPlans();
  const membershipPlanLabel = planLabel(plans, updated.planCode);
  try {
    await ensureCertificate({
      membershipId: updated.id,
      applicationId: linkedApp?.id ?? null,
      partyId: linkedApp?.partyId ?? null,
      userName: memberName,
      planLabel: membershipPlanLabel,
      joinDate,
    });
    await ensureReceipt({
      membershipId: updated.id,
      applicationId: linkedApp?.id ?? null,
      partyId: linkedApp?.partyId ?? null,
      reference: updated.reference,
      memberName,
      planLabel: membershipPlanLabel,
      amountNad: updated.amountNad,
      paidAt: joinDate,
    });
  } catch (error) {
    logger.error("membership.activate.document_failed", {
      membershipId: updated.id,
      error: String(error),
    });
  }

  return { membership: updated, alreadyActive: false as const };
}
