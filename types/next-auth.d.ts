import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role?: "admin" | "member";
    tier?: "student" | "individual" | "corporate";
  }
  interface Session {
    user: {
      id?: string;
      role?: "admin" | "member";
      tier?: "student" | "individual" | "corporate";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
    role?: string;
    tier?: string;
  }
}
