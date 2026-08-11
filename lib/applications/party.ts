import { randomUUID } from "crypto";
import { and, eq, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { party, partyParty } from "@/db/schema";
import { BAN_ORG_ID } from "./tenant";

export async function findOrCreatePersonParty(input: {
  email: string;
  displayName: string;
  phone?: string | null;
  profileId?: string | null;
}) {
  const email = input.email.trim().toLowerCase();
  const [existing] = await db
    .select()
    .from(party)
    .where(
      and(
        eq(party.orgId, BAN_ORG_ID),
        eq(party.kindCode, "person"),
        sql`lower(${party.email}) = ${email}`,
        isNull(party.deletedAt),
      ),
    )
    .limit(1);
  if (existing) {
    if (input.profileId && !existing.profileId) {
      const [updated] = await db
        .update(party)
        .set({ profileId: input.profileId, displayName: input.displayName, phone: input.phone ?? existing.phone })
        .where(eq(party.id, existing.id))
        .returning();
      return updated ?? existing;
    }
    return existing;
  }

  const [created] = await db
    .insert(party)
    .values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      kindCode: "person",
      statusCode: "active",
      displayName: input.displayName,
      email,
      phone: input.phone ?? null,
      profileId: input.profileId ?? null,
    })
    .returning();
  return created;
}

export async function findOrCreateOrgParty(input: { legalName: string; email?: string | null }) {
  const legalName = input.legalName.trim();
  const [existing] = await db
    .select()
    .from(party)
    .where(
      and(
        eq(party.orgId, BAN_ORG_ID),
        eq(party.kindCode, "organization"),
        eq(party.displayName, legalName),
        isNull(party.deletedAt),
      ),
    )
    .limit(1);
  if (existing) return existing;

  const [created] = await db
    .insert(party)
    .values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      kindCode: "organization",
      statusCode: "active",
      displayName: legalName,
      email: input.email?.trim().toLowerCase() ?? null,
    })
    .returning();
  return created;
}

export async function linkParties(input: {
  fromPartyId: string;
  toPartyId: string;
  relCode: string;
}) {
  const [existing] = await db
    .select()
    .from(partyParty)
    .where(
      and(
        eq(partyParty.orgId, BAN_ORG_ID),
        eq(partyParty.fromPartyId, input.fromPartyId),
        eq(partyParty.toPartyId, input.toPartyId),
        eq(partyParty.relCode, input.relCode),
        isNull(partyParty.deletedAt),
      ),
    )
    .limit(1);
  if (existing) return existing;

  const [created] = await db
    .insert(partyParty)
    .values({
      id: randomUUID(),
      orgId: BAN_ORG_ID,
      fromPartyId: input.fromPartyId,
      toPartyId: input.toPartyId,
      relCode: input.relCode,
    })
    .returning();
  return created;
}

export async function attachProfileToParty(partyId: string, profileId: string) {
  await db.update(party).set({ profileId }).where(eq(party.id, partyId));
}
