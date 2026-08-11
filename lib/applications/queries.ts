import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { application, applicationDocument, applicationStatusLog, crmActivity, media } from "@/db/schema";
import { BAN_ORG_ID } from "./tenant";
import type { ApplicationStatusCode, ApplicationTypeCode } from "./catalog";

export async function listApplications(filters: {
  statusCode?: string;
  typeCode?: string;
}) {
  const clauses = [eq(application.orgId, BAN_ORG_ID), isNull(application.deletedAt)];
  if (filters.statusCode) clauses.push(eq(application.statusCode, filters.statusCode));
  if (filters.typeCode) clauses.push(eq(application.typeCode, filters.typeCode));
  return db
    .select()
    .from(application)
    .where(and(...clauses))
    .orderBy(desc(application.createdAt));
}

export async function getApplicationById(id: string) {
  const [row] = await db
    .select()
    .from(application)
    .where(and(eq(application.orgId, BAN_ORG_ID), eq(application.id, id), isNull(application.deletedAt)))
    .limit(1);
  return row ?? null;
}

export async function listApplicationDocuments(applicationId: string) {
  return db
    .select({
      id: applicationDocument.id,
      typeCode: applicationDocument.typeCode,
      mediaId: applicationDocument.mediaId,
      createdAt: applicationDocument.createdAt,
      mime: media.mime,
      sizeBytes: media.sizeBytes,
    })
    .from(applicationDocument)
    .leftJoin(media, eq(applicationDocument.mediaId, media.id))
    .where(
      and(
        eq(applicationDocument.orgId, BAN_ORG_ID),
        eq(applicationDocument.applicationId, applicationId),
        isNull(applicationDocument.deletedAt),
      ),
    )
    .orderBy(applicationDocument.createdAt);
}

export async function listStatusLog(applicationId: string) {
  return db
    .select()
    .from(applicationStatusLog)
    .where(and(eq(applicationStatusLog.orgId, BAN_ORG_ID), eq(applicationStatusLog.applicationId, applicationId)))
    .orderBy(desc(applicationStatusLog.createdAt));
}

export async function listActivities(applicationId: string) {
  return db
    .select()
    .from(crmActivity)
    .where(and(eq(crmActivity.orgId, BAN_ORG_ID), eq(crmActivity.applicationId, applicationId)))
    .orderBy(desc(crmActivity.createdAt));
}

export type ApplicationRow = Awaited<ReturnType<typeof getApplicationById>>;
export type ListedApplication = Awaited<ReturnType<typeof listApplications>>[number];

export function displayName(row: { contactFirstName: string; contactLastName: string; legalName: string | null }) {
  return row.legalName?.trim() || `${row.contactFirstName} ${row.contactLastName}`.trim();
}

export type { ApplicationStatusCode, ApplicationTypeCode };
