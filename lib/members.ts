import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, memberships, media } from "@/db/schema";

export type DirectoryMember = {
  id: string;
  name: string;
  org: string | null;
  planCode: string;
  avatarUrl: string | null;
};

export async function listDirectory(): Promise<DirectoryMember[]> {
  const rows = await db
    .select({
      id: profiles.id,
      name: profiles.fullName,
      org: profiles.orgName,
      planCode: memberships.planCode,
      avatarUrl: media.url,
    })
    .from(profiles)
    .innerJoin(
      memberships,
      and(eq(memberships.profileId, profiles.id), eq(memberships.status, "active")),
    )
    .leftJoin(media, eq(profiles.avatarMediaId, media.id))
    .where(eq(profiles.showInDirectory, true))
    .orderBy(asc(profiles.fullName));

  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    org: r.org,
    planCode: r.planCode,
    avatarUrl: r.avatarUrl,
  }));
}
