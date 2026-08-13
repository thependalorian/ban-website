import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, memberships, payments, leads, application } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { toCsv } from "@/lib/csv";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Admin CSV export: /api/admin/export?entity=members|payments|leads|applications
export async function GET(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const entity = new URL(request.url).searchParams.get("entity");
  try {
    let csv: string;
    if (entity === "members") {
      const plans = await loadMembershipPlans();
      const rows = await db
        .select({
          name: profiles.fullName,
          email: profiles.email,
          org: profiles.orgName,
          planCode: memberships.planCode,
          status: memberships.status,
          amountNad: memberships.amountNad,
          reference: memberships.reference,
          startedAt: memberships.startedAt,
          createdAt: memberships.createdAt,
        })
        .from(memberships)
        .leftJoin(profiles, eq(memberships.profileId, profiles.id))
        .orderBy(desc(memberships.createdAt));
      csv = toCsv(
        ["Name", "Email", "Organisation", "Plan code", "Plan label", "Status", "Amount (NAD)", "Reference", "Started", "Created"],
        rows.map((r) => [
          r.name, r.email, r.org, r.planCode, planLabel(plans, r.planCode), r.status, r.amountNad, r.reference,
          r.startedAt ? new Date(r.startedAt).toISOString() : "",
          new Date(r.createdAt).toISOString(),
        ]),
      );
    } else if (entity === "payments") {
      const plans = await loadMembershipPlans();
      const rows = await db
        .select({
          ref: payments.gatewayRef,
          member: profiles.fullName,
          email: profiles.email,
          planCode: memberships.planCode,
          amountNad: payments.amountNad,
          status: payments.status,
          paidAt: payments.paidAt,
          createdAt: payments.createdAt,
        })
        .from(payments)
        .leftJoin(memberships, eq(payments.membershipId, memberships.id))
        .leftJoin(profiles, eq(memberships.profileId, profiles.id))
        .orderBy(desc(payments.createdAt));
      csv = toCsv(
        ["Reference", "Member", "Email", "Plan", "Amount (NAD)", "Status", "Paid At", "Created"],
        rows.map((r) => [
          r.ref, r.member, r.email, planLabel(plans, r.planCode), r.amountNad, r.status,
          r.paidAt ? new Date(r.paidAt).toISOString() : "",
          new Date(r.createdAt).toISOString(),
        ]),
      );
    } else if (entity === "leads") {
      const rows = await db.select().from(leads).orderBy(desc(leads.createdAt));
      csv = toCsv(
        ["Name", "Email", "Type", "Status", "Message", "Created"],
        rows.map((r) => [r.name, r.email, r.type, r.status, r.message, new Date(r.createdAt).toISOString()]),
      );
    } else if (entity === "applications") {
      const rows = await db.select().from(application).orderBy(desc(application.createdAt));
      csv = toCsv(
        ["Reference", "Type", "Status", "Name", "Email", "Organisation", "Plan code", "Amount", "Currency", "Created"],
        rows.map((r) => [
          r.reference,
          r.typeCode,
          r.statusCode,
          `${r.contactFirstName} ${r.contactLastName}`,
          r.contactEmail,
          r.legalName,
          r.planCode,
          r.proposedAmount,
          r.currencyCode,
          new Date(r.createdAt).toISOString(),
        ]),
      );
    } else {
      return NextResponse.json({ error: "Unknown entity. Use members, payments, leads, or applications." }, { status: 400 });
    }

    logger.info("admin.export", { entity });
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="ban-${entity}-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    logger.error("admin.export.failed", { entity, error: String(error) });
    return NextResponse.json({ error: "Export failed." }, { status: 500 });
  }
}
