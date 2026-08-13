import { NextResponse } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, memberships, profiles } from "@/db/schema";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { evaluateSignupEligibility } from "@/lib/applications/signupGate";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = String(url.searchParams.get("email") ?? "").trim().toLowerCase();
  if (!emailRe.test(email)) {
    return NextResponse.json({ error: "Enter a valid email." }, { status: 400 });
  }

  const [existing] = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);

  const [liveApplication] = await db
    .select()
    .from(application)
    .where(and(eq(application.orgId, BAN_ORG_ID), eq(application.contactEmail, email), isNull(application.deletedAt)))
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

  const gate = evaluateSignupEligibility({
    application: liveApplication
      ? {
          statusCode: liveApplication.statusCode,
          typeCode: liveApplication.typeCode,
          membershipId: liveApplication.membershipId,
        }
      : null,
    pendingMembership: pendingMembership
      ? {
          id: pendingMembership.id,
          planCode: pendingMembership.planCode,
          amountNad: pendingMembership.amountNad,
        }
      : null,
  });

  const plans = await loadMembershipPlans();

  if (!gate.ok) {
    return NextResponse.json({ ok: false, error: gate.error });
  }

  const planCode = pendingMembership?.planCode ?? liveApplication?.planCode;
  const amountNad = pendingMembership?.amountNad ?? (liveApplication?.proposedAmount ? Math.round(parseFloat(String(liveApplication.proposedAmount))) : null);

  return NextResponse.json({
    ok: true,
    planCode,
    planLabel: planLabel(plans, planCode),
    amountNad,
    currencyCode: "NAD",
  });
}
