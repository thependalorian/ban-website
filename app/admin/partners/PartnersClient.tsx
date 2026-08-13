"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";
import { MediaPicker, type PickedMedia } from "@/components/MediaPicker";

export type PartnerRow = {
  id: string;
  name: string;
  url: string | null;
  logoMediaId: string | null;
  sortOrder: number;
  logoUrl?: string | null;
};

const empty = { name: "", url: "", sortOrder: 0, logo: null as PickedMedia | null };

export function PartnersClient({ initial }: { initial: PartnerRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [draft, setDraft] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEdit(r: PartnerRow) {
    setEditingId(r.id);
    setDraft({
      name: r.name,
      url: r.url ?? "",
      sortOrder: r.sortOrder,
      logo: r.logoMediaId ? { id: r.logoMediaId, url: r.logoUrl ?? "", altText: r.name } : null,
    });
  }

  function reset() {
    setEditingId(null);
    setDraft(empty);
    setError(null);
  }

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body = {
        name: draft.name,
        url: draft.url || null,
        sortOrder: draft.sortOrder,
        logoMediaId: draft.logo?.id ?? null,
      };
      const res = await fetch(editingId ? `/api/admin/partners/${editingId}` : "/api/admin/partners", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      const item: PartnerRow = {
        ...j.item,
        logoUrl: draft.logo?.url ?? j.item.logoUrl ?? null,
      };
      if (editingId) {
        setRows((r) => r.map((x) => (x.id === editingId ? item : x)));
      } else {
        setRows((r) => [...r, item].sort((a, b) => a.sortOrder - b.sortOrder));
      }
      reset();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Remove this partner from the site?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/partners/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Delete failed.");
      }
      setRows((r) => r.filter((x) => x.id !== id));
      if (editingId === id) reset();
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Name</th>
              <th>URL</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-10 text-center text-base-content/60">
                  No partners yet. Add the first one on the right.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.sortOrder}</td>
                <td className="font-medium">{r.name}</td>
                <td className="max-w-[12rem] truncate text-sm text-base-content/60">{r.url ?? "—"}</td>
                <td>
                  <div className="flex justify-end gap-1">
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => startEdit(r)}>
                      <Icon name="edit" size={14} /> Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs text-error"
                      onClick={() => remove(r.id)}
                      disabled={busy}
                    >
                      <Icon name="trash" size={14} /> Remove
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid h-fit gap-4 rounded-box border border-base-300 bg-base-100 p-5">
        <h2 className="font-semibold">{editingId ? "Edit partner" : "Add partner"}</h2>
        {error && (
          <div role="alert" className="alert alert-error text-sm">
            <span>{error}</span>
          </div>
        )}
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Name</span>
          <input
            className="input input-bordered"
            value={draft.name}
            onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Website URL (optional)</span>
          <input
            className="input input-bordered font-mono text-sm"
            value={draft.url}
            onChange={(e) => setDraft((d) => ({ ...d, url: e.target.value }))}
            placeholder="https://"
          />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Sort order</span>
          <input
            type="number"
            min={0}
            max={999}
            className="input input-bordered w-28"
            value={draft.sortOrder}
            onChange={(e) => setDraft((d) => ({ ...d, sortOrder: Number(e.target.value) }))}
          />
        </label>
        <MediaPicker label="Logo (optional)" kind="image" value={draft.logo} onChange={(m) => setDraft((d) => ({ ...d, logo: m }))} />
        <div className="flex gap-2">
          <button
            type="button"
            className="btn btn-primary flex-1"
            onClick={save}
            disabled={busy || draft.name.trim().length < 2}
          >
            {busy ? <span className="loading loading-spinner loading-sm" /> : <Icon name="check" size={16} weight="bold" />}
            {editingId ? "Save changes" : "Add partner"}
          </button>
          {editingId && (
            <button type="button" className="btn btn-ghost" onClick={reset}>
              Cancel
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
