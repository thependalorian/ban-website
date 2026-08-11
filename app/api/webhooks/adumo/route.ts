import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { memberships, payments } from "@/db/schema";
import { adumoConfig } from "@/lib/adumo";
import { logger } from "@/lib/logger";

export async function POST(request: Request) {
  try {
    // No committed secret fallbacks: a known secret would let anyone forge
    // activation tokens. Misconfiguration fails closed.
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

    // Validate the token belongs to us (Adumo recommends checking cuid/mref/amount).
    if (decoded.cuid && String(decoded.cuid) !== ADUMO.merchantId) {
      logger.warn("adumo.webhook.cuid_mismatch", { cuid: String(decoded.cuid) });
      return NextResponse.json({ error: "Merchant mismatch" }, { status: 401 });
    }

    const reference = String(decoded.mref ?? "");
    // Adumo _RESULT: 0 = success, 1 = success with warning, -1 = failed.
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

    // The paid amount must match the membership exactly; a signed token for a
    // cheaper amount must never activate a more expensive tier.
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

    await db
      .update(memberships)
      .set(
        success
          ? { status: "active", startedAt: new Date() }
          : { status: "pending" },
      )
      .where(eq(memberships.id, membership.id));

    logger.info("adumo.webhook.processed", { reference, success });
    return NextResponse.json({ status: "success" });
  } catch (error) {
    logger.error("adumo.webhook.error", { error: String(error) });
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
