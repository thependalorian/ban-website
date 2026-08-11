import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomBytes, randomUUID } from "crypto";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog, memberships, payments, profiles } from "@/db/schema";
import { tiers } from "@/lib/content";
import { adumoConfig } from "@/lib/adumo";
import { rateLimited, clientIp } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { evaluateSignupEligibility } from "@/lib/applications/signupGate";
import { billingTierFor } from "@/lib/applications/catalog";
import type { AssociateAnswers } from "@/lib/applications/types";
import { writeMembershipStatusLog } from "@/lib/memberships/statusLog";
import { attachProfileToParty, findOrCreatePersonParty } from "@/lib/applications/party";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (rateLimited(`signup:${clientIp(request)}`, 5)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }
  try {
    const { tier, fullName, email, password } = await request.json();

    const tierId = String(tier?.id ?? "");
    const canonical = tiers.find((t) => t.id === tierId);
    if (!canonical) {
      return NextResponse.json({ error: "Please choose a valid membership tier." }, { status: 400 });
    }
    if (typeof fullName !== "string" || fullName.trim().length < 2) {
      return NextResponse.json({ error: "A valid full name is required." }, { status: 400 });
    }
    if (!emailRe.test(String(email ?? ""))) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const emailNorm = String(email).trim().toLowerCase();

    const [existing] = await db.select().from(profiles).where(eq(profiles.email, emailNorm)).limit(1);
    if (existing?.hashedPassword) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in to manage your membership." },
        { status: 409 },
      );
    }

    const [liveApplication] = await db
      .select()
      .from(application)
      .where(
        and(
          eq(application.orgId, BAN_ORG_ID),
          eq(application.contactEmail, emailNorm),
          isNull(application.deletedAt),
        ),
      )
      .orderBy(desc(application.createdAt))
      .limit(1);

    let pendingMembership = null;
    if (existing?.id) {
      const [row] = await db
        .select()
        .from(memberships)
        .where(and(eq(memberships.profileId, existing.id), eq(memberships.status, "pending")))
        .orderBy(desc(memberships.createdAt))
        .limit(1);
      pendingMembership = row ?? null;
    }
    if (!pendingMembership && liveApplication?.membershipId) {
      const [row] = await db
        .select()
        .from(memberships)
        .where(and(eq(memberships.id, liveApplication.membershipId), eq(memberships.status, "pending")))
        .limit(1);
      pendingMembership = row ?? null;
    }

    const answers = (liveApplication?.answers ?? {}) as AssociateAnswers;
    const gate = evaluateSignupEligibility({
      requestedTier: tierId,
      application: liveApplication
        ? {
            statusCode: liveApplication.statusCode,
            typeCode: liveApplication.typeCode,
            persona: answers.persona,
          }
        : null,
      pendingMembership: pendingMembership ? { tier: pendingMembership.tier } : null,
    });
    if (!gate.ok) {
      return NextResponse.json({ error: gate.error }, { status: gate.status });
    }

    const amountNad = pendingMembership
      ? pendingMembership.amountNad
      : Number(String(canonical.price).replace(/[^0-9]/g, ""));

    const [profile] = await db
      .insert(profiles)
      .values({
        id: existing?.id ?? randomUUID(),
        fullName: fullName.trim(),
        email: emailNorm,
        hashedPassword,
        orgName: liveApplication?.legalName ?? existing?.orgName ?? null,
      })
      .onConflictDoUpdate({
        target: profiles.email,
        set: { fullName: fullName.trim(), hashedPassword },
      })
      .returning();

    const person = await findOrCreatePersonParty({
      email: emailNorm,
      displayName: fullName.trim(),
      profileId: profile.id,
    });
    await attachProfileToParty(person.id, profile.id);
    if (liveApplication && !liveApplication.partyId) {
      await db.update(application).set({ partyId: person.id }).where(eq(application.id, liveApplication.id));
    }

    let membership = pendingMembership;
    if (!membership) {
      const expectedTier = liveApplication
        ? billingTierFor(
            liveApplication.typeCode as "corporate" | "associate",
            answers.persona,
          )
        : (tierId as "student" | "individual" | "corporate");
      const membershipId = randomUUID();
      const reference = `BAN-MEMBER-${randomBytes(8).toString("hex")}`;
      const [created] = await db
        .insert(memberships)
        .values({
          id: membershipId,
          profileId: profile.id,
          tier: expectedTier,
          amountNad,
          reference,
          status: "pending",
        })
        .returning();
      membership = created;
      await writeMembershipStatusLog({
        membershipId: created.id,
        fromStatusCode: null,
        toStatusCode: "pending",
        note: "Membership created from approved application at payment",
      });
      if (liveApplication) {
        await db.insert(applicationStatusLog).values({
          id: randomUUID(),
          orgId: BAN_ORG_ID,
          applicationId: liveApplication.id,
          fromStatusCode: liveApplication.statusCode,
          toStatusCode: "fee_due",
          note: "Payment started from approved application",
        });
        await db
          .update(application)
          .set({
            profileId: profile.id,
            membershipId: created.id,
            statusCode: "fee_due",
          })
          .where(eq(application.id, liveApplication.id));
      }
    }

    const paymentRef = membership.reference;
    await db.insert(payments).values({
      id: randomUUID(),
      membershipId: membership.id,
      amountNad: membership.amountNad,
      status: "initiated",
      gatewayRef: paymentRef,
    });

    logger.info("membership.signup.initiated", {
      email: emailNorm,
      tier: membership.tier,
      reference: paymentRef,
      source: gate.source,
    });

    const ADUMO = adumoConfig();
    const token = jwt.sign(
      {
        iss: "BAN-Website",
        cuid: ADUMO.merchantId,
        auid: ADUMO.applicationId,
        amount: String(membership.amountNad),
        mref: paymentRef,
        jti: randomBytes(32).toString("base64"),
        iat: Math.floor(Date.now() / 1000) - 60,
        exp: Math.floor(Date.now() / 1000) + 600,
        notificationURL: `${process.env.NEXT_PUBLIC_SITE_URL}/api/webhooks/adumo`,
      },
      ADUMO.jwtSecret,
    );

    return NextResponse.json({
      url: ADUMO.url,
      merchantId: ADUMO.merchantId,
      applicationId: ADUMO.applicationId,
      merchantReference: paymentRef,
      amount: String(membership.amountNad),
      token,
      redirectSuccessfulURL: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/success`,
      redirectFailedURL: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/failed`,
    });
  } catch (error) {
    logger.error("membership.signup.error", { error: String(error) });
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
