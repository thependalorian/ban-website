"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./Icon";

type Org = { name: string; email: string; location: string; linkedin: string; facebook: string; instagram: string };

export function OrgSettingsForm({ initial }: { initial: Org }) {
  const router = useRouter();
  const [form, setForm] = useState<Org>(initial);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function set<K extends keyof Org>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/admin/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setBusy(false);
    setMsg(res.ok ? "Saved. Public site updated." : "Failed to save.");
    if (res.ok) router.refresh();
  }

  const fields: [keyof Org, string, string][] = [
    ["name", "Organisation name", "text"],
    ["email", "Contact email", "email"],
    ["location", "Location", "text"],
    ["linkedin", "LinkedIn URL", "url"],
    ["facebook", "Facebook URL", "url"],
    ["instagram", "Instagram URL", "url"],
  ];

  return (
    <div className="grid gap-4">
      {msg && <p className="text-sm text-base-content/70">{msg}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map(([k, label, type]) => (
          <label key={k} className="grid gap-1.5 text-sm">
            <span className="font-medium">{label}</span>
            <input type={type} className="input input-bordered" value={form[k]} onChange={(e) => set(k, e.target.value)} />
          </label>
        ))}
      </div>
      <button type="button" className="btn btn-primary w-fit" onClick={save} disabled={busy}>
        {busy ? <span className="loading loading-spinner loading-sm" /> : <Icon name="check" size={16} weight="bold" />}
        Save organisation details
      </button>
    </div>
  );
}
