import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { profiles } from "@/db/schema";
import { getSessionUser } from "@/lib/authz";
import { logger } from "@/lib/logger";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { currentPassword, newPassword } = await request.json();
    if (!newPassword || String(newPassword).length < 8) {
      return NextResponse.json({ error: "New password must be at least 8 characters." }, { status: 400 });
    }
    const [row] = await db.select().from(profiles).where(eq(profiles.id, user.id)).limit(1);
    if (!row) return NextResponse.json({ error: "Not found." }, { status: 404 });
    if (row.hashedPassword) {
      const ok = await bcrypt.compare(String(currentPassword ?? ""), row.hashedPassword);
      if (!ok) return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
    }
    const hashed = await bcrypt.hash(String(newPassword), 10);
    await db.update(profiles).set({ hashedPassword: hashed }).where(eq(profiles.id, user.id));
    logger.info("account.password_changed", { id: user.id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    logger.error("account.password_failed", { error: String(error) });
    return NextResponse.json({ error: "Failed to change password." }, { status: 500 });
  }
}
