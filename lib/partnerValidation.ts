import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { media } from "@/db/schema";

/** Field validation for partners admin CRUD. */
export async function validatePartnerFields(b: Record<string, unknown>): Promise<{
  error?: string;
  patch: Record<string, unknown>;
}> {
  const patch: Record<string, unknown> = {};
  if ("name" in b) {
    const v = String(b.name ?? "").trim();
    if (v.length < 2 || v.length > 120) return { error: "Name must be 2-120 characters.", patch };
    patch.name = v;
  }
  if ("url" in b) {
    if (b.url == null || b.url === "") {
      patch.url = null;
    } else if (typeof b.url !== "string" || b.url.length > 500 || !/^https?:\/\//i.test(b.url)) {
      return { error: "URL must be an http(s) link of at most 500 characters.", patch };
    } else {
      patch.url = b.url.trim();
    }
  }
  if ("sortOrder" in b) {
    const n = Number(b.sortOrder);
    if (!Number.isInteger(n) || n < 0 || n > 999) return { error: "Sort order must be 0-999.", patch };
    patch.sortOrder = n;
  }
  if ("logoMediaId" in b) {
    if (b.logoMediaId == null || b.logoMediaId === "") {
      patch.logoMediaId = null;
    } else {
      const [m] = await db
        .select({ id: media.id })
        .from(media)
        .where(eq(media.id, String(b.logoMediaId)))
        .limit(1);
      if (!m) return { error: "Logo image not found.", patch };
      patch.logoMediaId = m.id;
    }
  }
  return { patch };
}
