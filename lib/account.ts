import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, media, memberships } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import type { AccountInitial } from "@/components/AccountForm";

export type MembershipInfo = {
  planCode: string;
  planLabel: string;
  status: string;
  renewsAt: string | null;
};

export async function loadMembership(): Promise<MembershipInfo | null> {
  const u = await getSessionUser();
  if (!u?.id) return null;
  const [m] = await db
    .select({ planCode: memberships.planCode, status: memberships.status, renewsAt: memberships.renewsAt })
    .from(memberships)
    .where(eq(memberships.profileId, u.id))
    .orderBy(desc(memberships.createdAt))
    .limit(1);
  if (!m) return null;
  const plans = await loadMembershipPlans();
  return {
    planCode: m.planCode,
    planLabel: planLabel(plans, m.planCode),
    status: m.status,
    renewsAt: m.renewsAt ? new Date(m.renewsAt).toISOString() : null,
  };
}

export async function loadAccount(): Promise<AccountInitial | null> {
  const u = await getSessionUser();
  if (!u?.id) return null;
  const [p] = await db.select().from(profiles).where(eq(profiles.id, u.id)).limit(1);
  if (!p) return null;
  let avatar: AccountInitial["avatar"] = null;
  if (p.avatarMediaId) {
    const [m] = await db.select().from(media).where(eq(media.id, p.avatarMediaId)).limit(1);
    if (m?.url) avatar = { id: m.id, url: m.url, altText: m.altText };
  }
  return {
    fullName: p.fullName ?? "",
    email: p.email ?? u.email ?? "",
    avatar,
    showInDirectory: p.showInDirectory,
  };
}

export async function currentAvatarUrl(): Promise<string | null> {
  const u = await getSessionUser();
  if (!u?.id) return null;
  const [p] = await db.select({ avatarMediaId: profiles.avatarMediaId }).from(profiles).where(eq(profiles.id, u.id)).limit(1);
  if (!p?.avatarMediaId) return null;
  const [m] = await db.select({ url: media.url }).from(media).where(eq(media.id, p.avatarMediaId)).limit(1);
  return m?.url ?? null;
}
