import { DashboardLayout } from "@/components/DashboardLayout";
import { ReactNode } from "react";
import { currentAvatarUrl } from "@/lib/account";
import { getSessionUser } from "@/lib/authz";

const portalNavItems = [
  { label: "Dashboard", href: "/portal/dashboard", icon: "layout" },
  { label: "My Membership", href: "/portal/membership", icon: "user" },
  { label: "Certificate", href: "/portal/certificate", icon: "seal" },
  { label: "Directory", href: "/portal/directory", icon: "users" },
  { label: "Resources", href: "/portal/resources", icon: "book" },
  { label: "Events", href: "/portal/events", icon: "calendar" },
  { label: "Opportunities", href: "/portal/opportunities", icon: "briefcase" },
  { label: "Settings", href: "/portal/settings", icon: "gear" },
];

export default async function PortalLayout({ children }: { children: ReactNode }) {
  const [avatarUrl, user] = await Promise.all([currentAvatarUrl(), getSessionUser()]);
  return (
    <DashboardLayout navItems={portalNavItems} avatarUrl={avatarUrl} userLabel={user?.name ?? user?.email ?? "Member"}>
      {children}
    </DashboardLayout>
  );
}
