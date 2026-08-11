import { NextResponse, type NextRequest } from "next/server";
import { and, desc, ilike, like, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { media } from "@/db/schema";
import { requireAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

// Admin: paginated + searchable + filterable media list. Powers MediaClient + MediaLibraryDialog.
export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const sp = req.nextUrl.searchParams;
    const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
    const limit = Math.min(100, parseInt(sp.get("limit") || "20", 10) || 20);
    const offset = (page - 1) * limit;
    const search = sp.get("search") || "";
    const type = sp.get("type") || "all";

    const where = [];
    if (search) where.push(ilike(media.altText, `%${search}%`));
    if (type === "image") where.push(like(media.mime, "image/%"));
    else if (type === "document") where.push(like(media.mime, "application/%"));
    const clause = where.length ? and(...where) : undefined;

    const [items, totalRows] = await Promise.all([
      db.select().from(media).where(clause).orderBy(desc(media.createdAt)).limit(limit).offset(offset),
      db.select({ count: sql<number>`count(*)::int` }).from(media).where(clause),
    ]);
    const total = totalRows[0]?.count ?? 0;

    return NextResponse.json({ items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Unauthorized")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    logger.error("api.media.list.error", { error: String(error) });
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
