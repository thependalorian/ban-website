import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { isAdmin } from "@/lib/authz";
import { getApplicationById } from "@/lib/applications/queries";
import { ensureApplicationPack } from "@/lib/applications/generatedDocs";
import { db } from "@/lib/db";
import { media } from "@/db/schema";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return new NextResponse("Forbidden", { status: 403 });
  const { id } = await params;
  const row = await getApplicationById(id);
  if (!row) return new NextResponse("Not found", { status: 404 });

  try {
    const stored = await ensureApplicationPack(row);
    const [file] = await db.select().from(media).where(eq(media.id, stored.mediaId)).limit(1);
    if (!file?.url) return new NextResponse("Stored pack is missing", { status: 500 });
    const pdf = await fetch(file.url);
    if (!pdf.ok) return new NextResponse("Could not read stored pack", { status: 502 });
    const headers = new Headers();
    headers.set("Content-Type", "application/pdf");
    headers.set("Content-Disposition", `attachment; filename="${row.reference}.pdf"`);
    return new Response(pdf.body, { headers });
  } catch (error) {
    logger.error("admin.applications.pdf_failed", { error: String(error) });
    return new NextResponse("Failed to generate PDF", { status: 500 });
  }
}
