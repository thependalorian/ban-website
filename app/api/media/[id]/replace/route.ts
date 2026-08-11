import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { media } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { ALLOWED_MIME, sizeCapFor, processAndUpload, deleteBlob } from "@/lib/blob";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

// Replace a media file in place: keeps the same row id (and all references), swaps the file.
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (user?.role !== "admin") return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  try {
    const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
    if (!ALLOWED_MIME.includes(file.type)) return NextResponse.json({ error: "Unsupported file type." }, { status: 400 });
    if (file.size > sizeCapFor(row.kind, file.type)) return NextResponse.json({ error: "File is too large." }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await processAndUpload(buffer, file.type, row.kind);

    const oldUrl = row.url;
    const [updated] = await db
      .update(media)
      .set({
        url: result.url,
        objectKey: result.objectKey,
        mime: result.mime,
        sizeBytes: result.size,
        width: result.width,
        height: result.height,
      })
      .where(eq(media.id, id))
      .returning();

    if (oldUrl && oldUrl !== result.url) await deleteBlob(oldUrl);
    logger.info("media.replaced", { id });
    return NextResponse.json({ media: updated });
  } catch (error) {
    logger.error("media.replace.error", { error: String(error) });
    const msg = error instanceof Error ? error.message : "Replace failed.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
