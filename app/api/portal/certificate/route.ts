import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { memberships, media, profiles } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { ensureCertificate } from "@/lib/applications/generatedDocs";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const sessionUser = await getSessionUser();
  if (!sessionUser?.id) return new NextResponse("Unauthorized", { status: 401 });

  const [user] = await db.select().from(profiles).where(eq(profiles.id, sessionUser.id)).limit(1);
  const [membership] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.profileId, sessionUser.id))
    .orderBy(desc(memberships.createdAt))
    .limit(1);

  if (!user || !membership) return new NextResponse("Membership not found", { status: 404 });
  if (membership.status !== "active") return new NextResponse("Membership not active", { status: 403 });

  const joinDate = new Date(membership.startedAt ?? membership.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  try {
    const plans = await loadMembershipPlans();
    const stored = await ensureCertificate({
      membershipId: membership.id,
      userName: user.fullName,
      planLabel: planLabel(plans, membership.planCode),
      joinDate,
    });
    const [file] = await db.select().from(media).where(eq(media.id, stored.mediaId)).limit(1);
    if (!file?.url) return new NextResponse("Certificate missing", { status: 500 });
    const pdf = await fetch(file.url);
    if (!pdf.ok) return new NextResponse("Could not read stored certificate", { status: 502 });
    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", 'attachment; filename="BAN-Certificate.pdf"');
    return new Response(pdf.body, { headers });
  } catch (error) {
    logger.error("portal.certificate.error", { error: String(error) });
    return new NextResponse("Failed to generate PDF", { status: 500 });
  }
}
