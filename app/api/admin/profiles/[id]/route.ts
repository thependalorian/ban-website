import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles } from "@/db/schema";
import { isAdmin } from "@/lib/authz";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id } = await params;
  try {
    const body = (await request.json()) as {
      fullName?: string;
      orgName?: string | null;
      showInDirectory?: boolean;
      role?: "member" | "admin";
    };

    const [existing] = await db.select().from(profiles).where(eq(profiles.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Not found." }, { status: 404 });

    const patch: Partial<typeof profiles.$inferInsert> = {};
    if (body.fullName !== undefined) {
      const name = String(body.fullName).trim();
      if (name.length < 2) return NextResponse.json({ error: "Full name is required." }, { status: 400 });
      patch.fullName = name;
    }
    if (body.orgName !== undefined) {
      patch.orgName = body.orgName === null || body.orgName === "" ? null : String(body.orgName).trim();
    }
    if (body.showInDirectory !== undefined) {
      patch.showInDirectory = Boolean(body.showInDirectory);
    }
    if (body.role !== undefined) {
      if (body.role !== "member" && body.role !== "admin") {
        return NextResponse.json({ error: "Invalid role." }, { status: 400 });
      }
      patch.role = body.role;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "No changes provided." }, { status: 400 });
    }

    const [updated] = await db.update(profiles).set(patch).where(eq(profiles.id, id)).returning();
    logger.info("admin.profile.patched", { id, keys: Object.keys(patch) });
    return NextResponse.json({ profile: updated });
  } catch (error) {
    logger.error("admin.profile.patch_failed", { error: String(error) });
    return NextResponse.json({ error: "Could not update profile." }, { status: 500 });
  }
}
