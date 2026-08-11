import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/authz";
import { updateSiteSettings } from "@/lib/siteSettings";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await request.json();
    const patch: Record<string, string> = {};
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    for (const k of ["name", "email", "location", "linkedin", "facebook", "instagram"] as const) {
      if (typeof b[k] !== "string") continue;
      const v = b[k].trim();
      if (v.length > 300) return NextResponse.json({ error: `${k} is too long.` }, { status: 400 });
      // These values render publicly (footer hrefs): enforce shapes.
      if (k === "email" && v && !emailRe.test(v)) {
        return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
      }
      if ((k === "linkedin" || k === "facebook" || k === "instagram") && v && !/^https?:\/\//i.test(v)) {
        return NextResponse.json({ error: `${k} must be an http(s) URL.` }, { status: 400 });
      }
      patch[k] = v;
    }
    const next = await updateSiteSettings(patch);
    logger.info("admin.settings.updated", {});
    return NextResponse.json({ settings: next });
  } catch (error) {
    logger.error("admin.settings.update_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
