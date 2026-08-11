import { and, asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, memberships, media } from "@/db/schema";

export type DirectoryMember = {
  id: string;
  name: string;
  org: string | null;
  tier: string;
  avatarUrl: string | null;
};

// Members who have opted into the directory (profiles.showInDirectory) and hold an
// active membership. Deliberately narrow: name, organisation, tier, avatar only.
export async function listDirectory(): Promise<DirectoryMember[]> {
  const rows = await db
    .select({
      id: profiles.id,
      name: profiles.fullName,
      org: profiles.orgName,
      tier: memberships.tier,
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
    tier: r.tier,
    avatarUrl: r.avatarUrl,
  }));
}
