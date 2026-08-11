import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  application,
  applicationDocument,
  crmActivity,
  generatedDocument,
  memberships,
  membershipStatusLog,
  party,
  partyParty,
  payments,
  profiles,
} from "@/db/schema";
import { BAN_ORG_ID } from "./tenant";

export async function getMember360(profileId: string) {
  const [profile] = await db.select().from(profiles).where(eq(profiles.id, profileId)).limit(1);
  if (!profile) return null;

  const [personParty] = await db
    .select()
    .from(party)
    .where(and(eq(party.orgId, BAN_ORG_ID), eq(party.profileId, profileId), isNull(party.deletedAt)))
    .limit(1);

  const memberMemberships = await db
    .select()
    .from(memberships)
    .where(eq(memberships.profileId, profileId))
    .orderBy(desc(memberships.createdAt));

  const membershipIds = memberMemberships.map((row) => row.id);

  const memberPayments =
    membershipIds.length === 0
      ? []
      : await db
          .select()
          .from(payments)
          .where(inArray(payments.membershipId, membershipIds))
          .orderBy(desc(payments.createdAt));

  const statusLogs =
    membershipIds.length === 0
      ? []
      : await db
          .select()
          .from(membershipStatusLog)
          .where(
            and(eq(membershipStatusLog.orgId, BAN_ORG_ID), inArray(membershipStatusLog.membershipId, membershipIds)),
          )
          .orderBy(desc(membershipStatusLog.createdAt));

  const applications = await db
    .select()
    .from(application)
    .where(
      and(
        eq(application.orgId, BAN_ORG_ID),
        isNull(application.deletedAt),
        or(eq(application.profileId, profileId), eq(application.contactEmail, profile.email)),
      ),
    )
    .orderBy(desc(application.createdAt));

  const applicationIds = applications.map((row) => row.id);

  const documents =
    applicationIds.length === 0
      ? []
      : await db
          .select()
          .from(applicationDocument)
          .where(
            and(
              eq(applicationDocument.orgId, BAN_ORG_ID),
              inArray(applicationDocument.applicationId, applicationIds),
              isNull(applicationDocument.deletedAt),
            ),
          );

  const generatedFilters = [];
  if (membershipIds.length) generatedFilters.push(inArray(generatedDocument.membershipId, membershipIds));
  if (applicationIds.length) generatedFilters.push(inArray(generatedDocument.applicationId, applicationIds));
  if (personParty) generatedFilters.push(eq(generatedDocument.partyId, personParty.id));

  const generatedDocuments =
    generatedFilters.length === 0
      ? []
      : await db
          .select()
          .from(generatedDocument)
          .where(and(eq(generatedDocument.orgId, BAN_ORG_ID), isNull(generatedDocument.deletedAt), or(...generatedFilters)))
          .orderBy(desc(generatedDocument.createdAt));

  const activities =
    applicationIds.length === 0
      ? []
      : await db
          .select()
          .from(crmActivity)
          .where(and(eq(crmActivity.orgId, BAN_ORG_ID), inArray(crmActivity.applicationId, applicationIds)))
          .orderBy(desc(crmActivity.createdAt));

  const relations = personParty
    ? await db
        .select()
        .from(partyParty)
        .where(
          and(eq(partyParty.orgId, BAN_ORG_ID), eq(partyParty.fromPartyId, personParty.id), isNull(partyParty.deletedAt)),
        )
    : [];

  return {
    profile,
    party: personParty ?? null,
    relations,
    applications,
    memberships: memberMemberships,
    payments: memberPayments,
    statusLogs,
    documents,
    generatedDocuments,
    activities,
  };
}
