import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog, memberships, payments, profiles } from "@/db/schema";
import { adumoConfig } from "@/lib/adumo";
import { logger } from "@/lib/logger";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { writeMembershipStatusLog } from "@/lib/memberships/statusLog";
import { ensureCertificate, ensureReceipt } from "@/lib/applications/generatedDocs";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";

export async function POST(request: Request) {
  try {
    const ADUMO = adumoConfig();

    const body = await request.json().catch(() => ({}));
    const responseToken = body._RESPONSE_TOKEN;
    if (!responseToken) {
      return NextResponse.json({ error: "Missing response token" }, { status: 400 });
    }

    let decoded: Record<string, unknown>;
    try {
      decoded = jwt.verify(responseToken, ADUMO.jwtSecret) as Record<string, unknown>;
    } catch (error) {
      logger.warn("adumo.webhook.invalid_token", { error: String(error) });
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    if (decoded.cuid && String(decoded.cuid) !== ADUMO.merchantId) {
      logger.warn("adumo.webhook.cuid_mismatch", { cuid: String(decoded.cuid) });
      return NextResponse.json({ error: "Merchant mismatch" }, { status: 401 });
    }

    const reference = String(decoded.mref ?? "");
    const result = Number(decoded.result ?? -1);
    const success = result === 0 || result === 1;

    if (!reference) {
      logger.warn("adumo.webhook.no_reference", {});
      return NextResponse.json({ status: "ignored" });
    }

    const [membership] = await db
      .select()
      .from(memberships)
      .where(eq(memberships.reference, reference))
      .limit(1);

    if (!membership) {
      logger.warn("adumo.webhook.unknown_reference", { reference });
      return NextResponse.json({ status: "ignored" });
    }

    const paidAmount = Number(decoded.amount ?? NaN);
    if (success && paidAmount !== membership.amountNad) {
      logger.warn("adumo.webhook.amount_mismatch", {
        reference,
        expected: membership.amountNad,
        received: String(decoded.amount),
      });
      await db
        .update(payments)
        .set({ status: "failed", raw: decoded })
        .where(eq(payments.gatewayRef, reference));
      return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
    }

    await db
      .update(payments)
      .set({
        status: success ? "paid" : "failed",
        raw: decoded,
        paidAt: success ? new Date() : null,
      })
      .where(eq(payments.gatewayRef, reference));

    const nextStatus = success ? "active" : "pending";
    if (membership.status !== nextStatus) {
      await writeMembershipStatusLog({
        membershipId: membership.id,
        fromStatusCode: membership.status,
        toStatusCode: nextStatus,
        note: success ? "Payment confirmed by Adumo" : "Payment failed",
      });
    }

    await db
      .update(memberships)
      .set(success ? { status: "active", startedAt: new Date() } : { status: "pending" })
      .where(eq(memberships.id, membership.id));

    if (success) {
      const [linkedApp] = await db
        .select()
        .from(application)
        .where(eq(application.membershipId, membership.id))
        .limit(1);
      if (linkedApp && linkedApp.statusCode !== "activated") {
        await db.insert(applicationStatusLog).values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          applicationId: linkedApp.id,
          fromStatusCode: linkedApp.statusCode,
          toStatusCode: "activated",
          note: "Membership activated after payment",
        });
        await db.update(application).set({ statusCode: "activated" }).where(eq(application.id, linkedApp.id));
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
      const membershipPlanLabel = planLabel(plans, membership.planCode);
      try {
        await ensureCertificate({
          membershipId: membership.id,
          applicationId: linkedApp?.id ?? null,
          partyId: linkedApp?.partyId ?? null,
          userName: memberName,
          planLabel: membershipPlanLabel,
          joinDate,
        });
        await ensureReceipt({
          membershipId: membership.id,
          applicationId: linkedApp?.id ?? null,
          partyId: linkedApp?.partyId ?? null,
          reference: membership.reference,
          memberName,
          planLabel: membershipPlanLabel,
          amountNad: membership.amountNad,
          paidAt: joinDate,
        });
      } catch (error) {
        logger.error("adumo.webhook.document_failed", { reference, error: String(error) });
      }
    }

    logger.info("adumo.webhook.processed", { reference, success });
    return NextResponse.json({ status: "success" });
  } catch (error) {
    logger.error("adumo.webhook.error", { error: String(error) });
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
