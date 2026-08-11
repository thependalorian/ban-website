import { NextResponse } from "next/server";
import { createElement } from "react";
import { renderToStream } from "@react-pdf/renderer";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { memberships, profiles } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { CertificateTemplate } from "@/components/portal/CertificateTemplate";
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

  const joinDate = new Date(membership.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  try {
    const element = createElement(CertificateTemplate, {
      userName: user.fullName,
      tier: membership.tier,
      joinDate,
    }) as unknown as Parameters<typeof renderToStream>[0];
    const stream = await renderToStream(element);
    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", 'attachment; filename="BAN-Certificate.pdf"');
    return new Response(stream as unknown as BodyInit, { headers });
  } catch (error) {
    logger.error("portal.certificate.error", { error: String(error) });
    return new NextResponse("Failed to generate PDF", { status: 500 });
  }
}
