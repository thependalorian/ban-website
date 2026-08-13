import { auth } from "@/auth";

type Role = "admin" | "member";

export type SessionUser = {
  id?: string;
  email?: string | null;
  name?: string | null;
  role?: Role;
  planCode?: string;
};

export { planAtLeast } from "@/lib/memberships/plans";

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  return (session?.user as SessionUser | undefined) ?? null;
}

async function isAdminUser(): Promise<boolean> {
  const u = await getSessionUser();
  return u?.role === "admin";
}

export async function isAdmin(): Promise<boolean> {
  return isAdminUser();
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdminUser())) {
    throw new Error("Unauthorized: Admin access required.");
  }
}
