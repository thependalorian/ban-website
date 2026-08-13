import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: "admin" | "member";
    planCode?: string;
  }
  interface Session {
    user: {
      id?: string;
      role?: "admin" | "member";
      planCode?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
    role?: string;
    planCode?: string;
  }
}
