"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { plansCopy } from "@/lib/copy/plans";
import type { MembershipPlanMeta } from "@/lib/memberships/plans";

export type PlanRow = {
  id: string;
  code: string;
  label: string;
  sortOrder: number;
  meta: MembershipPlanMeta;
  usage?: { pending: number; active: number; lapsed: number };
};

const emptyMeta: MembershipPlanMeta = {
  application_types: ["associate"],
  amount_nad: "300.00",
  currency_code: "NAD",
  cadence: "monthly",
  who: "",
  benefits: [""],
  published: false,
  featured: false,
  show_price: true,
};

const emptyDraft = { code: "", label: "", sortOrder: 0, meta: emptyMeta };

function rowToDraft(row: PlanRow) {
  return {
    code: row.code,
    label: row.label,
    sortOrder: row.sortOrder,
    meta: {
      ...row.meta,
      benefits: row.meta.benefits.length ? row.meta.benefits : [""],
    },
  };
}

function PlanPreview({ draft }: { draft: typeof emptyDraft }) {
  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-4 text-sm">
      <div className="text-xs font-medium uppercase tracking-wide text-base-content/50">Public card preview</div>
      <div className="mt-2 font-semibold">{draft.label || "Plan label"}</div>
      {draft.meta.who ? <p className="mt-1 text-xs text-base-content/65">{draft.meta.who}</p> : null}
      {draft.meta.show_price ? (
        <div className="mt-1 font-bold">
          N${draft.meta.amount_nad} / {draft.meta.cadence}
        </div>
      ) : (
        <p className="mt-1 text-xs">Fee confirmed on approval</p>
      )}
      <ul className="mt-2 space-y-1 text-xs">
        {draft.meta.benefits.filter(Boolean).slice(0, 3).map((b) => (
          <li key={b}>· {b}</li>
        ))}
      </ul>
    </div>
  );
}

export function PlanForm({
  initial,
  editingCode,
}: {
  initial?: PlanRow | null;
  editingCode?: string | null;
}) {
  const router = useRouter();
  const isEdit = !!editingCode && !!initial;
  const [draft, setDraft] = useState(initial ? rowToDraft(initial) : emptyDraft);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body = {
        code: draft.code,
        label: draft.label,
        sortOrder: draft.sortOrder,
        meta: {
          ...draft.meta,
          benefits: draft.meta.benefits.map((b) => b.trim()).filter(Boolean),
        },
      };
      const res = await fetch(isEdit ? `/api/admin/plans/${encodeURIComponent(editingCode!)}` : "/api/admin/plans", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      router.push("/admin/plans");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  function toggleAppType(type: "associate" | "corporate") {
    setDraft((d) => {
      const set = new Set(d.meta.application_types);
      if (set.has(type)) set.delete(type);
      else set.add(type);
      return { ...d, meta: { ...d.meta, application_types: [...set] as ("associate" | "corporate")[] } };
    });
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-6 lg:grid-cols-[1fr_280px]">
      <div className="rounded-box border border-base-300 bg-base-100 p-6">
        {error && (
          <div role="alert" className="alert alert-error mb-4 text-sm">
            <span>{error}</span>
          </div>
        )}
        <div className="grid gap-6">
          <section className="grid gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-base-content/60">CRM defaults</h2>
            {!isEdit && (
              <label className="grid gap-1 text-sm">
                <span className="font-medium">{plansCopy.code}</span>
                <input
                  className="input input-bordered"
                  value={draft.code}
                  onChange={(e) => setDraft({ ...draft, code: e.target.value.toLowerCase() })}
                  pattern="[a-z][a-z0-9_]*"
                />
                <span className="text-xs text-base-content/60">{plansCopy.codeHint}</span>
              </label>
            )}
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{plansCopy.label}</span>
              <input className="input input-bordered" value={draft.label} onChange={(e) => setDraft({ ...draft, label: e.target.value })} />
            </label>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{plansCopy.sortOrder}</span>
              <input
                type="number"
                className="input input-bordered"
                value={draft.sortOrder}
                onChange={(e) => setDraft({ ...draft, sortOrder: Number(e.target.value) })}
              />
            </label>
            <fieldset className="grid gap-2 text-sm">
              <legend className="font-medium">{plansCopy.applicationTypes}</legend>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="checkbox checkbox-sm" checked={draft.meta.application_types.includes("associate")} onChange={() => toggleAppType("associate")} />
                {plansCopy.associate}
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" className="checkbox checkbox-sm" checked={draft.meta.application_types.includes("corporate")} onChange={() => toggleAppType("corporate")} />
                {plansCopy.corporate}
              </label>
            </fieldset>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{plansCopy.amountNad}</span>
              <input
                className="input input-bordered"
                value={draft.meta.amount_nad}
                onChange={(e) => setDraft({ ...draft, meta: { ...draft.meta, amount_nad: e.target.value } })}
              />
            </label>
          </section>

          <section className="grid gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-base-content/60">Public listing</h2>
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{plansCopy.who}</span>
              <textarea className="textarea textarea-bordered" rows={2} value={draft.meta.who} onChange={(e) => setDraft({ ...draft, meta: { ...draft.meta, who: e.target.value } })} />
            </label>
            <div className="grid gap-2 text-sm">
              <span className="font-medium">{plansCopy.benefits}</span>
              {draft.meta.benefits.map((b, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    className="input input-bordered flex-1"
                    value={b}
                    onChange={(e) => {
                      const benefits = [...draft.meta.benefits];
                      benefits[i] = e.target.value;
                      setDraft({ ...draft, meta: { ...draft.meta, benefits } });
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      const benefits = draft.meta.benefits.filter((_, j) => j !== i);
                      setDraft({ ...draft, meta: { ...draft.meta, benefits: benefits.length ? benefits : [""] } });
                    }}
                  >
                    {plansCopy.removeBenefit}
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-ghost btn-sm self-start"
                onClick={() => setDraft({ ...draft, meta: { ...draft.meta, benefits: [...draft.meta.benefits, ""] } })}
              >
                {plansCopy.addBenefit}
              </button>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="checkbox checkbox-sm" checked={draft.meta.published} onChange={(e) => setDraft({ ...draft, meta: { ...draft.meta, published: e.target.checked } })} />
              {plansCopy.published}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="checkbox checkbox-sm" checked={draft.meta.featured} onChange={(e) => setDraft({ ...draft, meta: { ...draft.meta, featured: e.target.checked } })} />
              {plansCopy.featured}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" className="checkbox checkbox-sm" checked={draft.meta.show_price} onChange={(e) => setDraft({ ...draft, meta: { ...draft.meta, show_price: e.target.checked } })} />
              {plansCopy.showPrice}
            </label>
          </section>

          <div className="flex gap-2 pt-2">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={save}>
              {isEdit ? plansCopy.save : plansCopy.create}
            </button>
            <Link href="/admin/plans" className="btn btn-ghost">
              {plansCopy.back}
            </Link>
          </div>
        </div>
      </div>
      <PlanPreview draft={draft} />
    </div>
  );
}

export function PlansList({ initial, archived = [] }: { initial: PlanRow[]; archived?: PlanRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove(code: string, usage?: PlanRow["usage"]) {
    const u = usage ?? { pending: 0, active: 0, lapsed: 0 };
    const msg = `Delete plan ${code}? Usage — pending: ${u.pending}, active: ${u.active}, lapsed: ${u.lapsed}.`;
    if (!window.confirm(msg)) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/plans/${encodeURIComponent(code)}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Delete failed.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed.");
    } finally {
      setBusy(false);
    }
  }

  async function restore(code: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/plans/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore" }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Restore failed.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Restore failed.");
    } finally {
      setBusy(false);
    }
  }

  async function duplicate(code: string) {
    const newCode = window.prompt("New plan code (lowercase, underscores):", `${code}_copy`);
    if (!newCode) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/plans/${encodeURIComponent(code)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "duplicate", newCode }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Duplicate failed.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Duplicate failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {error && (
        <div role="alert" className="alert alert-error mb-4 text-sm">
          <span>{error}</span>
        </div>
      )}
      <div className="mb-4 flex justify-end">
        <Link href="/admin/plans/new" className="btn btn-primary btn-sm">
          {plansCopy.create}
        </Link>
      </div>
      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Label</th>
              <th>Types</th>
              <th>Fee</th>
              <th>Usage</th>
              <th>Published</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {initial.length === 0 && (
              <tr>
                <td colSpan={7} className="py-10 text-center text-base-content/60">
                  {plansCopy.empty}
                </td>
              </tr>
            )}
            {initial.map((r) => (
              <tr key={r.id}>
                <td>{r.sortOrder}</td>
                <td>
                  <div className="font-medium">{r.label}</div>
                  <div className="font-mono text-xs text-base-content/50">{r.code}</div>
                </td>
                <td className="text-xs">{r.meta.application_types.join(", ")}</td>
                <td>N${r.meta.amount_nad}</td>
                <td className="text-xs">
                  {r.usage ? `${r.usage.active} active · ${r.usage.pending} pending` : "—"}
                </td>
                <td>{r.meta.published ? "Yes" : "No"}</td>
                <td className="text-right">
                  <Link href={`/admin/plans/${encodeURIComponent(r.code)}/edit`} className="btn btn-ghost btn-xs">
                    Edit
                  </Link>
                  <button type="button" className="btn btn-ghost btn-xs" disabled={busy} onClick={() => duplicate(r.code)}>
                    Duplicate
                  </button>
                  <button type="button" className="btn btn-ghost btn-xs text-error" disabled={busy} onClick={() => remove(r.code, r.usage)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {archived.length > 0 && (
        <div className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">Archived plans</h2>
          <ul className="space-y-2 text-sm">
            {archived.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded-box border border-base-300 px-4 py-3">
                <span>
                  {r.label} <span className="font-mono text-xs text-base-content/50">({r.code})</span>
                </span>
                <button type="button" className="btn btn-outline btn-xs" disabled={busy} onClick={() => restore(r.code)}>
                  Restore
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
