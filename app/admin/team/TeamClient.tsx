"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/Icon";

export type TeamRow = {
  id: string;
  name: string;
  role: string;
  bio: string | null;
  sortOrder: number;
};

const empty = { name: "", role: "", bio: "", sortOrder: 0 };

// Team CRUD: powers the leadership section on the About page.
export function TeamClient({ initial }: { initial: TeamRow[] }) {
  const router = useRouter();
  const [rows, setRows] = useState(initial);
  const [draft, setDraft] = useState(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startEdit(r: TeamRow) {
    setEditingId(r.id);
    setDraft({ name: r.name, role: r.role, bio: r.bio ?? "", sortOrder: r.sortOrder });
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
      const res = await fetch(editingId ? `/api/admin/team/${editingId}` : "/api/admin/team", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...draft, bio: draft.bio || null }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      if (editingId) {
        setRows((r) => r.map((x) => (x.id === editingId ? j.item : x)));
      } else {
        setRows((r) => [...r, j.item].sort((a, b) => a.sortOrder - b.sortOrder));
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
    if (!window.confirm("Remove this team member from the site?")) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/team/${id}`, { method: "DELETE" });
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
              <th>Role</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-10 text-center text-base-content/60">
                  No team members yet. Add the first one on the right.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.sortOrder}</td>
                <td className="font-medium">{r.name}</td>
                <td>{r.role}</td>
                <td>
                  <div className="flex justify-end gap-1">
                    <button type="button" className="btn btn-ghost btn-xs" onClick={() => startEdit(r)}>
                      <Icon name="edit" size={14} /> Edit
                    </button>
                    <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => remove(r.id)} disabled={busy}>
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
        <h2 className="font-semibold">{editingId ? "Edit team member" : "Add team member"}</h2>
        {error && (
          <div role="alert" className="alert alert-error text-sm">
            <span>{error}</span>
          </div>
        )}
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Name</span>
          <input className="input input-bordered" value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Role</span>
          <input className="input input-bordered" value={draft.role} onChange={(e) => setDraft((d) => ({ ...d, role: e.target.value }))} placeholder="Executive Director" />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Bio (optional)</span>
          <textarea className="textarea textarea-bordered" rows={3} value={draft.bio} onChange={(e) => setDraft((d) => ({ ...d, bio: e.target.value }))} />
        </label>
        <label className="grid gap-1.5 text-sm">
          <span className="font-medium">Sort order</span>
          <input type="number" min={0} max={999} className="input input-bordered w-28" value={draft.sortOrder} onChange={(e) => setDraft((d) => ({ ...d, sortOrder: Number(e.target.value) }))} />
        </label>
        <div className="flex gap-2">
          <button type="button" className="btn btn-primary flex-1" onClick={save} disabled={busy || draft.name.trim().length < 2 || draft.role.trim().length < 2}>
            {busy ? <span className="loading loading-spinner loading-sm" /> : <Icon name="check" size={16} weight="bold" />}
            {editingId ? "Save changes" : "Add member"}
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
