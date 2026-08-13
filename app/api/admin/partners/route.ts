import { NextResponse } from "next/server";
import { and, asc, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { partners } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { validatePartnerFields } from "@/lib/partnerValidation";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const rows = await db
      .select()
      .from(partners)
      .where(isNull(partners.deletedAt))
      .orderBy(asc(partners.sortOrder), asc(partners.name));
    return NextResponse.json({ items: rows });
  } catch (error) {
    logger.error("admin.partners.list_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to load partners." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  try {
    const b = await request.json();
    const { error, patch } = await validatePartnerFields(b);
    if (error) return NextResponse.json({ error }, { status: 400 });
    if (!patch.name) return NextResponse.json({ error: "Name is required." }, { status: 400 });
    const [row] = await db
      .insert(partners)
      .values({
        name: patch.name as string,
        url: (patch.url as string | null | undefined) ?? null,
        logoMediaId: (patch.logoMediaId as string | null | undefined) ?? null,
        sortOrder: (patch.sortOrder as number | undefined) ?? 0,
      })
      .returning();
    logger.info("admin.partners.created", { id: row.id });
    return NextResponse.json({ item: row }, { status: 201 });
  } catch (error) {
    logger.error("admin.partners.create_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to create partner." }, { status: 500 });
  }
}
