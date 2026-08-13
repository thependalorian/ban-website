import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationDocument, media } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { processAndUpload } from "@/lib/blob";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES = ["identity", "company_registration", "proof_of_address", "supporting", "other"];

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;

  try {
    const [row] = await db
      .select()
      .from(application)
      .where(and(eq(application.id, id), isNull(application.deletedAt)))
      .limit(1);
    if (!row) return NextResponse.json({ error: "Application not found." }, { status: 404 });

    const form = await request.formData();
    const typeCode = String(form.get("typeCode") ?? "supporting").trim();
    if (!ALLOWED_TYPES.includes(typeCode)) {
      return NextResponse.json({ error: "Unknown document type." }, { status: 400 });
    }
    const file = form.get("file");
    if (!(file instanceof File) || file.size < 1) {
      return NextResponse.json({ error: "Choose a file to upload." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await processAndUpload(buffer, file.type || "application/octet-stream", typeCode);
    const mediaId = randomUUID();
    await db.insert(media).values({
      id: mediaId,
      bucket: "private",
      objectKey: uploaded.objectKey,
      kind: typeCode,
      mime: uploaded.mime,
      sizeBytes: uploaded.size,
      altText: file.name || typeCode,
      url: uploaded.url,
      width: uploaded.width,
      height: uploaded.height,
      visibility: "admin",
      status: "active",
    });
    const docId = randomUUID();
    await db.insert(applicationDocument).values({
      id: docId,
      orgId: BAN_ORG_ID,
      applicationId: row.id,
      mediaId,
      typeCode,
    });

    logger.info("admin.application.document_uploaded", { applicationId: id, typeCode });
    return NextResponse.json({ id: docId, mediaId }, { status: 201 });
  } catch (error) {
    logger.error("admin.application.document_failed", { error: String(error) });
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
