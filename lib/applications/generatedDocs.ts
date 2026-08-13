import { createElement } from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { randomUUID } from "crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { applicationDocument, generatedDocument, media } from "@/db/schema";
import { processAndUpload } from "@/lib/blob";
import { logger } from "@/lib/logger";
import { BAN_ORG_ID } from "./tenant";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { ApplicationPackPdf } from "@/components/features/applications/ApplicationPackPdf";
import { CertificateTemplate } from "@/components/portal/CertificateTemplate";
import { ReceiptPdf } from "@/components/features/applications/ReceiptPdf";
import type { ApplicationAnswers } from "./types";
import { listApplicationDocuments, type ApplicationRow } from "./queries";

export type GeneratedDocKind = "application_pack" | "certificate" | "receipt";

async function findGenerated(typeCode: GeneratedDocKind, where: { applicationId?: string; membershipId?: string }) {
  const clauses = [
    eq(generatedDocument.orgId, BAN_ORG_ID),
    eq(generatedDocument.typeCode, typeCode),
    isNull(generatedDocument.deletedAt),
  ];
  if (where.applicationId) clauses.push(eq(generatedDocument.applicationId, where.applicationId));
  if (where.membershipId) clauses.push(eq(generatedDocument.membershipId, where.membershipId));
  const [row] = await db
    .select()
    .from(generatedDocument)
    .where(and(...clauses))
    .limit(1);
  return row ?? null;
}

async function storePdf(input: {
  typeCode: GeneratedDocKind;
  buffer: Buffer;
  applicationId?: string | null;
  membershipId?: string | null;
  partyId?: string | null;
}) {
  const uploaded = await processAndUpload(input.buffer, "application/pdf", input.typeCode);
  const mediaId = randomUUID();
  await db.insert(media).values({
    id: mediaId,
    bucket: "private",
    objectKey: uploaded.objectKey,
    kind: input.typeCode,
    mime: uploaded.mime,
    sizeBytes: uploaded.size,
    altText: input.typeCode,
    url: uploaded.url,
    visibility: "admin",
    status: "active",
  });
  const [row] = await db
    .insert(generatedDocument)
    .values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      typeCode: input.typeCode,
      applicationId: input.applicationId ?? null,
      membershipId: input.membershipId ?? null,
      partyId: input.partyId ?? null,
      mediaId,
    })
    .returning();
  return row;
}

function fmt(d: Date | null | undefined) {
  return d
    ? new Date(d).toLocaleDateString("en-NA", { year: "numeric", month: "long", day: "numeric" })
    : null;
}

export async function persistSignatureDocument(applicationId: string, image: { buffer: Buffer; mime: string }) {
  const uploaded = await processAndUpload(image.buffer, image.mime, "signature");
  const mediaId = randomUUID();
  await db.insert(media).values({
    id: mediaId,
    bucket: "private",
    objectKey: uploaded.objectKey,
    kind: "signature",
    mime: uploaded.mime,
    sizeBytes: uploaded.size,
    altText: "signature",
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
    typeCode: "signature",
  });
  return mediaId;
}

export async function ensureApplicationPack(
  row: NonNullable<ApplicationRow>,
  signatureDataUrl?: string,
) {
  const existing = await findGenerated("application_pack", { applicationId: row.id });
  if (existing) return existing;

  const docs = await listApplicationDocuments(row.id);
  const answers = { ...((row.answers ?? {}) as ApplicationAnswers) };
  if (signatureDataUrl) answers.signatureDataUrl = signatureDataUrl;

  const plans = await loadMembershipPlans();

  const element = createElement(ApplicationPackPdf, {
    reference: row.reference,
    typeCode: row.typeCode,
    statusCode: row.statusCode,
    contactName: `${row.contactFirstName} ${row.contactLastName}`,
    contactEmail: row.contactEmail,
    contactPhone: row.contactPhone,
    contactPosition: row.contactPosition,
    legalName: row.legalName,
    tradingName: row.tradingName,
    registrationNumber: row.registrationNumber,
    signedName: row.signedName,
    signedAt: fmt(row.signedAt),
    planLabel: row.planCode ? planLabel(plans, row.planCode) : null,
    proposedAmount: row.proposedAmount,
    currencyCode: row.currencyCode,
    answers,
    documents: docs.map((d) => ({ typeCode: d.typeCode })),
    createdAt: fmt(row.createdAt) ?? "",
  }) as unknown as Parameters<typeof renderToBuffer>[0];

  const buffer = Buffer.from(await renderToBuffer(element));
  return storePdf({
    typeCode: "application_pack",
    buffer,
    applicationId: row.id,
    partyId: row.partyId,
  });
}

export async function ensureCertificate(input: {
  membershipId: string;
  partyId?: string | null;
  applicationId?: string | null;
  userName: string;
  planLabel: string;
  joinDate: string;
}) {
  const existing = await findGenerated("certificate", { membershipId: input.membershipId });
  if (existing) return existing;
  const element = createElement(CertificateTemplate, {
    userName: input.userName,
    planLabel: input.planLabel,
    joinDate: input.joinDate,
  }) as unknown as Parameters<typeof renderToBuffer>[0];
  const buffer = Buffer.from(await renderToBuffer(element));
  return storePdf({
    typeCode: "certificate",
    buffer,
    applicationId: input.applicationId,
    membershipId: input.membershipId,
    partyId: input.partyId,
  });
}

export async function ensureReceipt(input: {
  membershipId: string;
  partyId?: string | null;
  applicationId?: string | null;
  reference: string;
  memberName: string;
  planLabel: string;
  amountNad: number;
  paidAt: string;
}) {
  const existing = await findGenerated("receipt", { membershipId: input.membershipId });
  if (existing) return existing;
  const element = createElement(ReceiptPdf, {
    reference: input.reference,
    memberName: input.memberName,
    planLabel: input.planLabel,
    amountNad: input.amountNad,
    paidAt: input.paidAt,
  }) as unknown as Parameters<typeof renderToBuffer>[0];
  const buffer = Buffer.from(await renderToBuffer(element));
  return storePdf({
    typeCode: "receipt",
    buffer,
    applicationId: input.applicationId,
    membershipId: input.membershipId,
    partyId: input.partyId,
  });
}

export async function persistPackSafely(row: NonNullable<ApplicationRow>, signatureDataUrl?: string) {
  try {
    return await ensureApplicationPack(row, signatureDataUrl);
  } catch (error) {
    logger.error("application.pack.persist_failed", { id: row.id, error: String(error) });
    return null;
  }
}
