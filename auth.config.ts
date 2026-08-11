import type { NextAuthConfig } from "next-auth";

// Edge-safe base config (no DB, no bcrypt). Used by middleware and spread into auth.ts.
export const authConfig = {
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
  providers: [], // real providers live in auth.ts (Node runtime)
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        const u = user as { id?: string; role?: string; tier?: string };
        token.role = u.role ?? "member";
        token.tier = u.tier;
        token.uid = u.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        const su = session.user as { id?: string; role?: string; tier?: string };
        su.role = (token.role as string) ?? "member";
        su.tier = token.tier as string | undefined;
        su.id = token.uid as string | undefined;
      }
      return session;
    },
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const role = (auth?.user as { role?: string } | undefined)?.role;
      if (path.startsWith("/admin")) return role === "admin";
      if (path.startsWith("/portal")) return !!auth?.user;
      return true;
    },
  },
} satisfies NextAuthConfig;
