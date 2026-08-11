import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { media } from "@/db/schema";
import { getSessionUser, tierAtLeast } from "@/lib/authz";
import { deleteBlob } from "@/lib/blob";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIERS = ["student", "individual", "corporate"];
const VIS = ["public", "member", "tier", "admin"];

// Gated delivery: authorize by visibility, then stream from Blob (URL stays server-side).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
  if (!row || !row.url || row.status !== "active") {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  if (row.visibility !== "public") {
    const user = await getSessionUser();
    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const isOwner = row.ownerId === user.id;
    const admin = user.role === "admin";
    let ok = isOwner || admin;
    if (!ok && row.visibility === "member") ok = true;
    if (!ok && row.visibility === "tier") ok = tierAtLeast(user.tier, row.minTier);
    if (!ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const upstream = await fetch(row.url);
  if (!upstream.ok || !upstream.body) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  const headers = new Headers();
  headers.set("Content-Type", row.mime ?? "application/octet-stream");
  headers.set("Cache-Control", row.visibility === "public" ? "public, max-age=3600" : "private, no-store");
  if (row.mime === "application/pdf") headers.set("Content-Disposition", "attachment");
  return new NextResponse(upstream.body, { headers });
}

// Edit metadata (alt text, kind, visibility, tier). Admin only.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const b = await request.json();
    const patch: Record<string, unknown> = {};
    if (typeof b.altText === "string") patch.altText = b.altText.trim() || null;
    if (typeof b.kind === "string" && b.kind.trim()) patch.kind = b.kind.trim();
    if (typeof b.visibility === "string" && VIS.includes(b.visibility)) {
      patch.visibility = b.visibility;
      patch.bucket = b.visibility === "public" ? "public" : "private";
      if (b.visibility !== "tier") patch.minTier = null;
    }
    if ("minTier" in b) patch.minTier = TIERS.includes(b.minTier) ? b.minTier : null;
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    const [row] = await db.update(media).set(patch).where(eq(media.id, id)).returning();
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    logger.info("media.updated", { id });
    return NextResponse.json({ media: row });
  } catch (error) {
    logger.error("media.update.error", { error: String(error) });
    return NextResponse.json({ error: "Failed to update." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    if (row.url) await deleteBlob(row.url);
    await db.delete(media).where(eq(media.id, id));
    logger.info("media.deleted", { id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("media.delete.error", { id, error: String(error) });
    return NextResponse.json({ error: "Failed to delete." }, { status: 500 });
  }
}
