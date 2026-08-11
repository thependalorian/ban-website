import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { and, desc, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { profiles, memberships } from "@/db/schema";
import { authConfig } from "./auth.config";
import { logger } from "@/lib/logger";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (creds) => {
        const email = String(creds?.email ?? "").toLowerCase().trim();
        const password = String(creds?.password ?? "");
        if (!email || !password) return null;
        try {
          const [user] = await db.select().from(profiles).where(eq(profiles.email, email)).limit(1);
          if (!user?.hashedPassword) return null;
          const ok = await bcrypt.compare(password, user.hashedPassword);
          if (!ok) return null;
          // Active membership tier (if any) for tier-gated access.
          const [m] = await db
            .select({ tier: memberships.tier })
            .from(memberships)
            .where(and(eq(memberships.profileId, user.id), eq(memberships.status, "active")))
            .orderBy(desc(memberships.createdAt))
            .limit(1);
          return {
            id: user.id,
            email: user.email,
            name: user.fullName,
            role: user.role,
            tier: m?.tier,
          };
        } catch (error) {
          logger.error("auth.authorize.error", { error: String(error) });
          return null;
        }
      },
    }),
  ],
});
