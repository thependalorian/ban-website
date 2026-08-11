import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { media } from "@/db/schema";
import { getSessionUser, requireAdmin } from "@/lib/authz";
import { ALLOWED_MIME, sizeCapFor, processAndUpload } from "@/lib/blob";
import { rateLimited } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

const VIS = ["public", "member", "tier", "admin"];
const TIERS = ["student", "individual", "corporate"];

export async function POST(request: Request): Promise<NextResponse> {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (rateLimited(`upload:${user.id}`, 10)) {
    return NextResponse.json({ error: "Too many uploads. Please wait a moment." }, { status: 429 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    const kind = String(form.get("kind") ?? "image");
    // Non-admins may only upload their own avatar.
    if (kind !== "avatar") {
      try {
        await requireAdmin();
      } catch {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    let visibility = String(form.get("visibility") ?? "public");
    if (!VIS.includes(visibility)) visibility = "public";
    if (kind === "avatar") visibility = "public";
    const minTierRaw = String(form.get("minTier") ?? "");
    const minTier = TIERS.includes(minTierRaw) ? minTierRaw : null;
    const altText = String(form.get("alt") ?? "").trim() || null;

    const mime = file.type;
    if (!ALLOWED_MIME.includes(mime)) return NextResponse.json({ error: "Unsupported file type." }, { status: 400 });
    if (file.size > sizeCapFor(kind, mime)) return NextResponse.json({ error: "File is too large." }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await processAndUpload(buffer, mime, kind);

    const [row] = await db
      .insert(media)
      .values({
        bucket: visibility === "public" ? "public" : "private",
        objectKey: result.objectKey,
        kind,
        ownerId: user.id,
        mime: result.mime,
        sizeBytes: result.size,
        altText,
        url: result.url,
        width: result.width,
        height: result.height,
        visibility,
        minTier: minTier as "student" | "individual" | "corporate" | null,
        status: "active",
      })
      .returning();

    logger.info("media.uploaded", { id: row.id, kind, mime: result.mime });
    return NextResponse.json({ media: row }, { status: 201 });
  } catch (error) {
    logger.error("media.upload.error", { error: String(error) });
    const msg = error instanceof Error ? error.message : "Upload failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
