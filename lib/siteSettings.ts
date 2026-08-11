import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { siteSettings } from "@/db/schema";
import { site } from "@/lib/site";
import { logger } from "@/lib/logger";

export type SiteSettings = {
  name: string;
  email: string;
  location: string;
  linkedin: string;
  facebook: string;
  instagram: string;
};

const defaults: SiteSettings = {
  name: site.name,
  email: site.email,
  location: site.location,
  linkedin: site.socials.linkedin,
  facebook: site.socials.facebook,
  instagram: site.socials.instagram,
};

// DB values override the static defaults from lib/site.ts.
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    const data = (row?.data ?? {}) as Partial<SiteSettings>;
    return { ...defaults, ...data };
  } catch (error) {
    logger.error("siteSettings.load_failed", { error: String(error) });
    return defaults;
  }
}

export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next = { ...current, ...patch };
  await db
    .insert(siteSettings)
    .values({ id: 1, data: next, updatedAt: new Date() })
    .onConflictDoUpdate({ target: siteSettings.id, set: { data: next, updatedAt: new Date() } });
  return next;
}
