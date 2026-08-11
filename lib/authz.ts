import { auth } from "@/auth";

type Role = "admin" | "member";
type Tier = "student" | "individual" | "corporate";

export type SessionUser = {
  id?: string;
  email?: string | null;
  name?: string | null;
  role?: Role;
  tier?: Tier;
};

export { tierAtLeast } from "@/lib/tiers";

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  return (session?.user as SessionUser | undefined) ?? null;
}

async function isAdminUser(): Promise<boolean> {
  const u = await getSessionUser();
  return u?.role === "admin";
}

// Boolean check (used by API handlers that return 401 themselves).
export async function isAdmin(): Promise<boolean> {
  return isAdminUser();
}

// Throwing guard (used by handlers with try/catch → 401/403).
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminUser())) {
    throw new Error("Unauthorized: Admin access required.");
  }
}
