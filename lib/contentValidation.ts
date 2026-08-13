import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { media } from "@/db/schema";
import { sanitizeBody } from "@/lib/sanitize";
import { slugify } from "@/lib/slugify";

export { slugify };

export const CONTENT_TYPES = [
  "news",
  "press",
  "publication",
  "webinar",
  "event",
  "policy",
  "opportunity",
] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

// Shared field validation for content create + update. Returns an error string
// or the cleaned patch. Body HTML is sanitized server-side before persisting.
export async function validateContentFields(
  b: Record<string, unknown>,
  keys: readonly string[],
): Promise<{ error?: string; patch: Record<string, unknown> }> {
  const patch: Record<string, unknown> = {};
  for (const k of keys) {
    if (!(k in b)) continue;
    const v = b[k];
    switch (k) {
      case "title": {
        const t = String(v ?? "").trim();
        if (t.length < 3 || t.length > 300) return { error: "Title must be 3-300 characters.", patch };
        patch.title = t;
        break;
      }
      case "summary":
        if (v != null && (typeof v !== "string" || v.length > 2000))
          return { error: "Summary must be a string of at most 2000 characters.", patch };
        patch.summary = (v as string | null) ?? null;
        break;
      case "body":
        if (v != null && (typeof v !== "string" || v.length > 200_000))
          return { error: "Body must be a string of at most 200000 characters.", patch };
        patch.body = v ? sanitizeBody(v as string) : null;
        break;
      case "author":
        if (v != null && (typeof v !== "string" || v.length > 120))
          return { error: "Author must be a string of at most 120 characters.", patch };
        patch.author = (v as string | null) ?? null;
        break;
      case "published":
        if (v != null && (typeof v !== "string" || v.length > 64))
          return { error: "Published must be a string of at most 64 characters.", patch };
        patch.published = (v as string | null) ?? "";
        break;
      case "isPublished":
        if (typeof v !== "boolean") return { error: "isPublished must be a boolean.", patch };
        patch.isPublished = v;
        break;
      case "coverMediaId": {
        if (v == null) {
          patch.coverMediaId = null;
          break;
        }
        const [m] = await db.select({ id: media.id }).from(media).where(eq(media.id, String(v))).limit(1);
        if (!m) return { error: "Cover image not found.", patch };
        patch.coverMediaId = m.id;
        break;
      }
      case "meta": {
        // Structured extras per type: events (where/kind), opportunities
        // (location/jobType/applyUrl). Allowlisted keys, bounded strings.
        if (v == null) {
          patch.meta = null;
          break;
        }
        if (typeof v !== "object" || Array.isArray(v)) return { error: "meta must be an object.", patch };
        const src = v as Record<string, unknown>;
        const clean: Record<string, string> = {};
        for (const key of ["where", "kind", "location", "jobType", "applyUrl", "timing"] as const) {
          const val = src[key];
          if (val == null || val === "") continue;
          if (typeof val !== "string" || val.length > 300)
            return { error: `meta.${key} must be a string of at most 300 characters.`, patch };
          if (key === "applyUrl" && !/^https?:\/\//i.test(val))
            return { error: "meta.applyUrl must be an http(s) URL.", patch };
          if (key === "timing" && val !== "upcoming" && val !== "past")
            return { error: "meta.timing must be upcoming or past.", patch };
          clean[key] = val.trim();
        }
        patch.meta = Object.keys(clean).length ? clean : null;
        break;
      }
    }
  }
  return { patch };
}
