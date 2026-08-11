"use client";

import { signOut } from "next-auth/react";
import { Icon } from "./Icon";

export function LogoutButton() {
  return (
    <button type="button" className="btn btn-ghost btn-sm justify-start" onClick={() => signOut({ callbackUrl: "/" })}>
      <Icon name="logout" size={18} />
      Sign out
    </button>
  );
}
