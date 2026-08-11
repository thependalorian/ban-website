"use client";

import { useRouter } from "next/navigation";

export function RowDelete({ url, confirmText }: { url: string; confirmText?: string }) {
  const router = useRouter();
  async function onClick() {
    if (!confirm(confirmText ?? "Delete this item? This cannot be undone.")) return;
    const res = await fetch(url, { method: "DELETE" });
    if (res.ok) router.refresh();
  }
  return (
    <button type="button" className="btn btn-ghost btn-xs text-error" onClick={onClick}>
      Delete
    </button>
  );
}
