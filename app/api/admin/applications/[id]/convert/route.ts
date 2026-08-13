import { NextResponse } from "next/server";
import { randomBytes, randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog, crmActivity, memberships, profiles } from "@/db/schema";
import { getSessionUser, isAdmin } from "@/lib/authz";
import { getApplicationById } from "@/lib/applications/queries";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { attachProfileToParty, findOrCreatePersonParty } from "@/lib/applications/party";
import { writeMembershipStatusLog } from "@/lib/memberships/statusLog";
import { loadMembershipPlans, planForCode, validatePlanForApplication } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";
import type { ApplicationTypeCode } from "@/lib/applications/catalog";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const user = await getSessionUser();
  const { id } = await params;

  try {
    const row = await getApplicationById(id);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    if (row.membershipId) {
      return NextResponse.json({ error: "This application already has a membership." }, { status: 409 });
    }
    if (row.statusCode !== "approved" && row.statusCode !== "fee_due") {
      return NextResponse.json({ error: "Approve the application before creating a membership." }, { status: 409 });
    }
    if (!row.planCode || !row.proposedAmount) {
      return NextResponse.json({ error: "Set a membership plan and fee before converting." }, { status: 409 });
    }

    const plans = await loadMembershipPlans();
    const check = validatePlanForApplication(plans, row.planCode, row.typeCode as ApplicationTypeCode);
    if (!check.ok) return NextResponse.json({ error: check.error }, { status: 400 });

    const amountNad = Math.round(parseFloat(String(row.proposedAmount)));
    if (!Number.isFinite(amountNad) || amountNad < 0) {
      return NextResponse.json({ error: "Invalid fee on application." }, { status: 409 });
    }

    const fullName = `${row.contactFirstName} ${row.contactLastName}`.trim();
    const planLabel = planForCode(plans, row.planCode)?.label ?? row.planCode;

    const [existing] = await db.select().from(profiles).where(eq(profiles.email, row.contactEmail)).limit(1);
    const profileId = existing?.id ?? randomUUID();
    if (!existing) {
      await db.insert(profiles).values({
        id: profileId,
        fullName,
        email: row.contactEmail,
        orgName: row.legalName,
      });
    }

    const person = await findOrCreatePersonParty({
      email: row.contactEmail,
      displayName: fullName,
      phone: row.contactPhone,
      profileId,
    });
    await attachProfileToParty(person.id, profileId);

    const membershipId = randomUUID();
    const [membership] = await db
      .insert(memberships)
      .values({
        id: membershipId,
        profileId,
        planCode: row.planCode,
        status: "pending",
        amountNad,
        reference: `BAN-MEMBER-${randomBytes(8).toString("hex")}`,
      })
      .returning();

    await writeMembershipStatusLog({
      membershipId: membership.id,
      fromStatusCode: null,
      toStatusCode: "pending",
      note: `Pending membership created: ${planLabel}, NAD ${amountNad}`,
      actorId: user?.id ?? null,
    });

    await db.insert(applicationStatusLog).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId: row.id,
      fromStatusCode: row.statusCode,
      toStatusCode: "fee_due",
      note: "Membership created; fee due before activation",
      actorId: user?.id ?? null,
    });

    await db.insert(crmActivity).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId: row.id,
      typeCode: "review",
      body: `Converted to pending membership: ${planLabel}, NAD ${amountNad}`,
      actorId: user?.id ?? null,
    });

    const [updated] = await db
      .update(application)
      .set({
        partyId: row.partyId ?? person.id,
        profileId,
        membershipId: membership.id,
        statusCode: "fee_due",
      })
      .where(eq(application.id, row.id))
      .returning();

    logger.info("application.converted", { id: row.id, membershipId: membership.id, planCode: row.planCode });
    return NextResponse.json({ application: updated, membershipId: membership.id });
  } catch (error) {
    logger.error("admin.applications.convert_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not create the membership." }, { status: 500 });
  }
}
