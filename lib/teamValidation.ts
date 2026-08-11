// Field validation for team CRUD (admin API).
export function validateTeamFields(b: Record<string, unknown>): {
  error?: string;
  patch: Record<string, unknown>;
} {
  const patch: Record<string, unknown> = {};
  if ("name" in b) {
    const v = String(b.name ?? "").trim();
    if (v.length < 2 || v.length > 120) return { error: "Name must be 2-120 characters.", patch };
    patch.name = v;
  }
  if ("role" in b) {
    const v = String(b.role ?? "").trim();
    if (v.length < 2 || v.length > 120) return { error: "Role must be 2-120 characters.", patch };
    patch.role = v;
  }
  if ("bio" in b) {
    if (b.bio != null && (typeof b.bio !== "string" || b.bio.length > 1000))
      return { error: "Bio must be at most 1000 characters.", patch };
    patch.bio = (b.bio as string | null) ?? null;
  }
  if ("sortOrder" in b) {
    const n = Number(b.sortOrder);
    if (!Number.isInteger(n) || n < 0 || n > 999) return { error: "Sort order must be 0-999.", patch };
    patch.sortOrder = n;
  }
  return { patch };
}
