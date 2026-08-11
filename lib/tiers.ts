// Pure tier ranking (no auth/db imports so it is unit-testable and edge-safe).
const RANK: Record<string, number> = { student: 1, individual: 2, corporate: 3 };

export function tierRank(t?: string | null): number {
  return t ? RANK[t] ?? 0 : 0;
}

// True if the user's tier meets/exceeds the minimum required tier.
export function tierAtLeast(userTier?: string | null, minTier?: string | null): boolean {
  if (!minTier) return true;
  return tierRank(userTier) >= tierRank(minTier);
}
