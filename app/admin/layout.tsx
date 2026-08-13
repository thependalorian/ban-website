import { DashboardLayout } from "@/components/DashboardLayout";
import { ReactNode } from "react";
import { currentAvatarUrl } from "@/lib/account";
import { getSessionUser } from "@/lib/authz";

const adminNavItems = [
  { label: "Overview", href: "/admin/overview", icon: "layout" },
  { label: "Members", href: "/admin/members", icon: "users" },
  { label: "Applications", href: "/admin/applications", icon: "file" },
  { label: "Plans", href: "/admin/plans", icon: "star" },
  { label: "Payments", href: "/admin/payments", icon: "credit-card" },
  { label: "Content", href: "/admin/content", icon: "pencil" },
  { label: "Media", href: "/admin/media", icon: "image" },
  { label: "Leads", href: "/admin/leads", icon: "envelope" },
  { label: "Team", href: "/admin/team", icon: "user" },
  { label: "Partners", href: "/admin/partners", icon: "handshake" },
  { label: "Settings", href: "/admin/settings", icon: "gear" },
];
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const [avatarUrl, user] = await Promise.all([currentAvatarUrl(), getSessionUser()]);
  return (
    <DashboardLayout navItems={adminNavItems} avatarUrl={avatarUrl} userLabel={user?.name ?? user?.email ?? "Admin"}>
      {children}
    </DashboardLayout>
  );
}
