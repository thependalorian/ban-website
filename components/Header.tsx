"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { primaryNav } from "@/lib/site";
import { chromeCopy } from "@/lib/copy/chrome";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-40 border-b border-base-200 bg-base-100/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label={chromeCopy.header.primaryNav}>
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-base-200 ${
                isActive(item.href) ? "text-primary" : "text-base-content/75"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <Link href="/login" className="btn btn-ghost btn-sm">
            {chromeCopy.header.login}
          </Link>
          <Link href="/apply" className="btn btn-primary btn-sm">
            {chromeCopy.header.apply}
          </Link>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-square lg:hidden"
          aria-label={chromeCopy.header.toggleMenu}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Icon name="menu" size={22} />
        </button>
      </div>

      {open && (
        <div className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-base-200 bg-base-100 lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4" aria-label={chromeCopy.header.mobileNav}>
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-base font-medium hover:bg-base-200"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <Link href="/login" onClick={() => setOpen(false)} className="btn btn-ghost">
                {chromeCopy.header.login}
              </Link>
              <Link href="/apply" onClick={() => setOpen(false)} className="btn btn-primary">
                {chromeCopy.header.apply}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
