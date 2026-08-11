import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, memberships, payments } from "@/db/schema";
import { tiers } from "@/lib/content";
import { adumoConfig } from "@/lib/adumo";
import { rateLimited, clientIp } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  if (rateLimited(`signup:${clientIp(request)}`, 5)) {
    return NextResponse.json({ error: "Too many attempts. Please wait a minute." }, { status: 429 });
  }
  try {
    const { tier, fullName, email, password } = await request.json();

    // Server-authoritative pricing: only the tier id is trusted; the amount
    // always comes from the canonical tier definition, never the client.
    const tierId = String(tier?.id ?? "");
    const canonical = tiers.find((t) => t.id === tierId);
    if (!canonical) {
      return NextResponse.json({ error: "Please choose a valid membership tier." }, { status: 400 });
    }
    if (typeof fullName !== "string" || fullName.trim().length < 2) {
      return NextResponse.json({ error: "A valid full name is required." }, { status: 400 });
    }
    if (!emailRe.test(String(email ?? ""))) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }
    if (typeof password !== "string" || password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const amountNad = Number(String(canonical.price).replace(/[^0-9]/g, ""));
    const reference = `BAN-MEMBER-${randomBytes(8).toString("hex")}`;
    const hashedPassword = await bcrypt.hash(password, 10);
    const emailNorm = String(email).trim().toLowerCase();

    // Never let an anonymous request modify an established account: if the
    // email already belongs to a profile with a password, they must sign in.
    const [existing] = await db.select().from(profiles).where(eq(profiles.email, emailNorm)).limit(1);
    if (existing?.hashedPassword) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in to manage your membership." },
        { status: 409 },
      );
    }

    // New signup, or claiming a password-less legacy profile.
    const [profile] = await db
      .insert(profiles)
      .values({ fullName: fullName.trim(), email: emailNorm, hashedPassword })
      .onConflictDoUpdate({
        target: profiles.email,
        set: { fullName: fullName.trim(), hashedPassword },
      })
      .returning();

    const [membership] = await db
      .insert(memberships)
      .values({
        profileId: profile.id,
        tier: tierId as "student" | "individual" | "corporate",
        amountNad,
        reference,
        status: "pending",
      })
      .returning();

    await db.insert(payments).values({
      membershipId: membership.id,
      amountNad,
      status: "initiated",
      gatewayRef: reference,
    });

    logger.info("membership.signup.initiated", { email: emailNorm, tier: tierId, reference });

    const ADUMO = adumoConfig();
    const token = jwt.sign(
      {
        iss: "BAN-Website",
        cuid: ADUMO.merchantId,
        auid: ADUMO.applicationId,
        amount: String(amountNad),
        mref: reference,
        jti: randomBytes(32).toString("base64"),
        iat: Math.floor(Date.now() / 1000) - 60,
        exp: Math.floor(Date.now() / 1000) + 600,
        notificationURL: `${process.env.NEXT_PUBLIC_SITE_URL}/api/webhooks/adumo`,
      },
      ADUMO.jwtSecret,
    );

    return NextResponse.json({
      url: ADUMO.url,
      merchantId: ADUMO.merchantId,
      applicationId: ADUMO.applicationId,
      merchantReference: reference,
      amount: String(amountNad),
      token,
      redirectSuccessfulURL: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/success`,
      redirectFailedURL: `${process.env.NEXT_PUBLIC_SITE_URL}/payment/failed`,
    });
  } catch (error) {
    logger.error("membership.signup.error", { error: String(error) });
    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
