import { NextResponse } from "next/server";
import { randomBytes, randomUUID } from "crypto";
import { db } from "@/lib/db";
import { application, applicationDocument, applicationStatusLog, media } from "@/db/schema";
import { BAN_ORG_ID } from "@/lib/applications/tenant";
import { parsePayloadJson, validateApplicationPayload } from "@/lib/applications/validation";
import type { DocumentKindCode } from "@/lib/applications/catalog";
import { DOCUMENT_KINDS } from "@/lib/applications/catalog";
import { ALLOWED_MIME, processAndUpload, sizeCapFor } from "@/lib/blob";
import { clientIp, rateLimited } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

const DOC_PREFIX = "doc_";

export async function POST(request: Request) {
  if (rateLimited(`application:${clientIp(request)}`, 5)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }

  try {
    const form = await request.formData();
    const payload = parsePayloadJson(form.get("payload"));
    if (!payload) {
      return NextResponse.json({ error: "The application payload is missing or invalid." }, { status: 400 });
    }

    // Honeypot: bots that fill hidden fields get a fake success.
    if (typeof payload.website_url === "string" && payload.website_url.trim()) {
      logger.warn("application.honeypot", { ip: clientIp(request) });
      return NextResponse.json({ reference: `BAN-APP-${randomBytes(4).toString("hex")}` }, { status: 201 });
    }

    const files = new Map<DocumentKindCode, File>();
    for (const [key, value] of form.entries()) {
      if (!key.startsWith(DOC_PREFIX) || !(value instanceof File) || value.size === 0) continue;
      const kind = key.slice(DOC_PREFIX.length) as DocumentKindCode;
      if (!DOCUMENT_KINDS.some((d) => d.code === kind)) {
        return NextResponse.json({ error: "One or more uploaded documents are not a recognised type." }, { status: 400 });
      }
      files.set(kind, value);
    }

    const validated = validateApplicationPayload(payload, [...files.keys()]);
    if ("error" in validated) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const applicationId = randomUUID();
    const reference = `BAN-APP-${randomBytes(6).toString("hex").toUpperCase()}`;

    await db.insert(application).values({
      id: applicationId,
      orgId: BAN_ORG_ID,
      reference,
      typeCode: validated.value.typeCode,
      statusCode: "submitted",
      contactFirstName: validated.value.contactFirstName,
      contactLastName: validated.value.contactLastName,
      contactEmail: validated.value.contactEmail,
      contactPhone: validated.value.contactPhone ?? null,
      contactPosition: validated.value.contactPosition ?? null,
      legalName: validated.value.legalName ?? null,
      tradingName: validated.value.tradingName ?? null,
      registrationNumber: validated.value.registrationNumber ?? null,
      answers: validated.value.answers,
      declarationAccepted: true,
      signedName: validated.value.signedName,
      signedAt: validated.value.signedAt,
      proposedAmount: validated.value.proposedAmount,
      currencyCode: "NAD",
    });

    await db.insert(applicationStatusLog).values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      applicationId,
      fromStatusCode: null,
      toStatusCode: "submitted",
      note: "Application submitted",
    });

    for (const [kind, file] of files) {
      const mime = file.type;
      if (!ALLOWED_MIME.includes(mime)) {
        return NextResponse.json({ error: "Unsupported file type. Use PDF, JPEG, or PNG." }, { status: 400 });
      }
      if (file.size > sizeCapFor("application_doc", mime)) {
        return NextResponse.json({ error: "A supporting document is too large." }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploaded = await processAndUpload(buffer, mime, "application_doc");
      const mediaId = randomUUID();
      await db.insert(media).values({
        id: mediaId,
        bucket: "private",
        objectKey: uploaded.objectKey,
        kind: "application_doc",
        mime: uploaded.mime,
        sizeBytes: uploaded.size,
        altText: kind,
        url: uploaded.url,
        width: uploaded.width,
        height: uploaded.height,
        visibility: "admin",
        status: "active",
      });
      await db.insert(applicationDocument).values({
        id: randomUUID(),
        orgId: BAN_ORG_ID,
        applicationId,
        mediaId,
        typeCode: kind,
      });
    }

    logger.info("application.submitted", { type: validated.value.typeCode, reference });
    return NextResponse.json({ id: applicationId, reference }, { status: 201 });
  } catch (error) {
    logger.error("application.submit.error", { error: String(error) });
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
