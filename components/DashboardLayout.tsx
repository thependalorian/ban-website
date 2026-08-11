import { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { Icon } from "./Icon";
import { Logo } from "./Logo";
import { LogoutButton } from "./LogoutButton";

type DashboardLayoutProps = {
  children: ReactNode;
  navItems: { label: string; href: string; icon: string }[];
  avatarUrl?: string | null;
  userLabel?: string;
};

export function DashboardLayout({ children, navItems, avatarUrl, userLabel }: DashboardLayoutProps) {
  const avatar = avatarUrl ? (
    <span className="relative block h-8 w-8 overflow-hidden rounded-full bg-base-300">
      <Image src={avatarUrl} alt="" fill className="object-cover" unoptimized />
    </span>
  ) : (
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
      <Icon name="user" size={18} />
    </span>
  );

  return (
    <div className="drawer lg:drawer-open">
      <input id="dash-drawer" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col">
        <div className="navbar sticky top-0 z-30 border-b border-base-200 bg-base-100/80 backdrop-blur print:hidden lg:hidden">
          <div className="flex-none">
            <label htmlFor="dash-drawer" className="btn btn-square btn-ghost">
              <Icon name="menu" />
            </label>
          </div>
          <div className="flex-1">
            <Logo compact />
          </div>
          {avatar}
        </div>
        <main className="flex-1">{children}</main>
      </div>
      <div className="drawer-side print:hidden">
        <label htmlFor="dash-drawer" className="drawer-overlay"></label>
        <div className="flex min-h-full w-80 flex-col bg-base-200 text-base-content">
          <div className="p-4">
            <Logo />
          </div>
          <ul className="menu flex-1 gap-0.5 p-4 pt-0">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <Icon name={item.icon} size={18} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-base-300 p-4">
            <div className="mb-2 flex items-center gap-2.5">
              {avatar}
              <span className="truncate text-sm font-medium">{userLabel ?? "Account"}</span>
            </div>
            <LogoutButton />
          </div>
        </div>
      </div>
    </div>
  );
}
