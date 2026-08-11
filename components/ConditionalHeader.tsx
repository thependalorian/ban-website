"use client";

import { usePathname } from "next/navigation";
import { Header } from "./Header";

export function ConditionalHeader() {
  const pathname = usePathname();
  const isAdminOrPortal = pathname.startsWith("/admin") || pathname.startsWith("/portal");

  if (isAdminOrPortal) {
    return null;
  }

  return <Header />;
}
