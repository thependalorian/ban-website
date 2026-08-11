import { randomUUID } from "crypto";
import { db } from "@/lib/db";
import { membershipStatusLog } from "@/db/schema";
import { BAN_ORG_ID } from "@/lib/applications/tenant";

export async function writeMembershipStatusLog(input: {
  membershipId: string;
  fromStatusCode: string | null;
  toStatusCode: string;
  note?: string | null;
  actorId?: string | null;
}) {
  await db.insert(membershipStatusLog).values({
    id: randomUUID(),
    orgId: BAN_ORG_ID,
    membershipId: input.membershipId,
    fromStatusCode: input.fromStatusCode,
    toStatusCode: input.toStatusCode,
    note: input.note ?? null,
    actorId: input.actorId ?? null,
  });
}
