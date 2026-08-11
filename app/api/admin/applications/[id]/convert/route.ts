import { NextResponse } from "next/server";
import { randomBytes, randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationStatusLog, memberships, profiles } from "@/db/schema";
import { getSessionUser, isAdmin } from "@/lib/authz";
import { getApplicationById } from "@/lib/applications/queries";
import { billingTierFor } from "@/lib/applications/catalog";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import type { AssociateAnswers } from "@/lib/applications/types";
import { logger } from "@/lib/logger";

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

    const answers = (row.answers ?? {}) as AssociateAnswers;
    const tier = billingTierFor(row.typeCode as "corporate" | "associate", answers.persona);
    const amountNad = Number(row.proposedAmount ?? (tier === "corporate" ? 1000 : tier === "student" ? 150 : 300));
    const fullName = `${row.contactFirstName} ${row.contactLastName}`.trim();

    const [existing] = await db.select().from(profiles).where(eq(profiles.email, row.contactEmail)).limit(1);
    let profileId = existing?.id;
    if (!profileId) {
      const [created] = await db
        .insert(profiles)
        .values({
          fullName,
          email: row.contactEmail,
          orgName: row.legalName,
        })
        .returning();
      profileId = created.id;
    }

    const [membership] = await db
      .insert(memberships)
      .values({
        profileId,
        tier,
        status: "pending",
        amountNad,
        reference: `BAN-MEMBER-${randomBytes(8).toString("hex")}`,
      })
      .returning();

    await db.insert(applicationStatusLog).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId: row.id,
      fromStatusCode: row.statusCode,
      toStatusCode: "fee_due",
      note: "Membership created; fee due before activation",
      actorId: user?.id ?? null,
    });

    const [updated] = await db
      .update(application)
      .set({
        profileId,
        membershipId: membership.id,
        statusCode: "fee_due",
      })
      .where(eq(application.id, row.id))
      .returning();

    logger.info("application.converted", { id: row.id, membershipId: membership.id, tier });
    return NextResponse.json({ application: updated, membershipId: membership.id });
  } catch (error) {
    logger.error("admin.applications.convert_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not create the membership." }, { status: 500 });
  }
}
