import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, media } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

// Update the signed-in user's own profile (name, avatar, directory opt-in).
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const b = await request.json();
    const patch: Record<string, unknown> = {};
    if (typeof b.fullName === "string" && b.fullName.trim().length >= 2 && b.fullName.trim().length <= 120) {
      patch.fullName = b.fullName.trim();
    }
    if ("avatarMediaId" in b) {
      if (b.avatarMediaId == null) {
        patch.avatarMediaId = null;
      } else {
        // Ownership check: only the caller's own avatar upload may be linked.
        const [m] = await db
          .select({ id: media.id })
          .from(media)
          .where(and(eq(media.id, String(b.avatarMediaId)), eq(media.ownerId, user.id), eq(media.kind, "avatar")))
          .limit(1);
        if (!m) return NextResponse.json({ error: "Invalid avatar." }, { status: 400 });
        patch.avatarMediaId = m.id;
      }
    }
    if (typeof b.showInDirectory === "boolean") patch.showInDirectory = b.showInDirectory;
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }
    const [row] = await db.update(profiles).set(patch).where(eq(profiles.id, user.id)).returning();
    logger.info("account.updated", { id: user.id });
    return NextResponse.json({ profile: { id: row.id, fullName: row.fullName, preferences: row.preferences } });
  } catch (error) {
    logger.error("account.update_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
