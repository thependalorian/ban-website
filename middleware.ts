import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

// Edge middleware: enforces the `authorized` callback for matched routes.
export const { auth: middleware } = NextAuth(authConfig);

export const config = {
  matcher: ["/admin/:path*", "/portal/:path*"],
};
