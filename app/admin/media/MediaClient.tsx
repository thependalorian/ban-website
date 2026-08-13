"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { UploadModal } from "@/components/media/UploadModal";
import { Icon } from "@/components/Icon";

export type MediaRow = {
  id: string;
  url: string | null;
  altText: string | null;
  kind: string;
  mime: string | null;
  sizeBytes: number | null;
  width: number | null;
  height: number | null;
  visibility: string;
  minPlanCode: string | null;
  createdAt: string | null;
  usedBy: { label: string; href?: string }[];
};

const KINDS = ["image", "cover", "logo", "avatar", "resource", "gallery"];
const VIS = ["public", "member", "tier", "admin"];

function fmtSize(n: number | null) {
  if (!n) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function DebouncedInput({
  value: initialValue,
  onChange,
  debounce = 400,
  ...props
}: {
  value: string;
  onChange: (value: string) => void;
  debounce?: number;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  const [value, setValue] = useState(initialValue);
  useEffect(() => {
    const t = setTimeout(() => onChange(value), debounce);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <input {...props} value={value} onChange={(e) => setValue(e.target.value)} />;
}

export function MediaClient({
  initialData,
  totalPages,
  currentPage,
  planOptions,
}: {
  initialData: MediaRow[];
  totalPages: number;
  currentPage: number;
  planOptions: { code: string; label: string }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editing, setEditing] = useState<MediaRow | null>(null);

  function pushParams(patch: Record<string, string | null>) {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") current.delete(k);
      else current.set(k, v);
    }
    router.push(`/admin/media?${current.toString()}`);
  }

  async function handleDelete(item: MediaRow) {
    if (!window.confirm(`Delete "${item.altText || "this item"}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/media/${item.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-base-content/60">{initialData.length} shown</p>
        <button className="btn btn-primary btn-sm" onClick={() => setUploadOpen(true)}>
          <Icon name="upload" size={16} weight="bold" /> Upload media
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-3">
        <DebouncedInput
          type="text"
          placeholder="Search by alt text"
          className="input input-bordered input-sm w-full max-w-xs"
          value={searchParams.get("search") || ""}
          onChange={(v) => pushParams({ search: v || null, page: "1" })}
        />
        <select
          className="select select-bordered select-sm"
          value={searchParams.get("type") || "all"}
          onChange={(e) => pushParams({ type: e.target.value === "all" ? null : e.target.value, page: "1" })}
        >
          <option value="all">All types</option>
          <option value="image">Images</option>
          <option value="document">Documents</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-box border border-base-300">
        <table className="table">
          <thead>
            <tr>
              <th>Preview</th>
              <th>Alt text</th>
              <th>Kind</th>
              <th>Size</th>
              <th>Used by</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {initialData.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center text-base-content/60">
                  No media. Upload your first asset.
                </td>
              </tr>
            ) : (
              initialData.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.url && item.mime?.startsWith("image/") ? (
                      <div className="relative h-12 w-16 overflow-hidden rounded bg-base-200">
                        <Image src={item.url} alt={item.altText ?? ""} fill className="object-cover" unoptimized />
                      </div>
                    ) : (
                      <div className="flex h-12 w-16 items-center justify-center rounded bg-base-200">
                        <Icon name="file" size={20} />
                      </div>
                    )}
                  </td>
                  <td className="max-w-48 truncate">{item.altText || <span className="text-base-content/40">—</span>}</td>
                  <td>
                    <span className="badge badge-ghost badge-sm">{item.kind}</span>
                    {item.visibility !== "public" && (
                      <span className="badge badge-primary badge-outline badge-sm ml-1">{item.visibility}</span>
                    )}
                  </td>
                  <td className="text-sm text-base-content/60">{fmtSize(item.sizeBytes)}</td>
                  <td className="text-sm">
                    {item.usedBy.length ? `${item.usedBy.length} place${item.usedBy.length > 1 ? "s" : ""}` : <span className="text-base-content/40">—</span>}
                  </td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <button className="btn btn-ghost btn-xs" onClick={() => setEditing(item)}>
                        <Icon name="edit" size={14} /> Edit
                      </button>
                      <button className="btn btn-ghost btn-xs text-error" onClick={() => handleDelete(item)}>
                        <Icon name="trash" size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="join mt-6 flex justify-center">
          <button className="btn join-item" disabled={currentPage <= 1} onClick={() => pushParams({ page: String(currentPage - 1) })}>
            «
          </button>
          <button className="btn join-item">{`Page ${currentPage} of ${totalPages}`}</button>
          <button className="btn join-item" disabled={currentPage >= totalPages} onClick={() => pushParams({ page: String(currentPage + 1) })}>
            »
          </button>
        </div>
      )}

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
      {editing && (
        <EditModal
          item={editing}
          planOptions={planOptions}
          onClose={() => setEditing(null)}
          onSaved={() => router.refresh()}
        />
      )}
    </div>
  );
}

function EditModal({
  item,
  planOptions,
  onClose,
  onSaved,
}: {
  item: MediaRow;
  planOptions: { code: string; label: string }[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [alt, setAlt] = useState(item.altText ?? "");
  const [kind, setKind] = useState(item.kind);
  const [vis, setVis] = useState(item.visibility);
  const [planCode, setPlanCode] = useState(item.minPlanCode ?? planOptions[0]?.code ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const replaceRef = useRef<HTMLInputElement>(null);
  const proxy = `/api/media/${item.id}`;

  async function save() {
    setBusy(true);
    setMsg(null);
    const res = await fetch(proxy, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ altText: alt, kind, visibility: vis, minPlanCode: vis === "tier" ? planCode : null }),
    });
    setBusy(false);
    if (res.ok) {
      onSaved();
      onClose();
    } else setMsg("Save failed.");
  }

  async function replace(file: File) {
    setBusy(true);
    setMsg(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`${proxy}/replace`, { method: "POST", body: fd });
    setBusy(false);
    if (res.ok) {
      onSaved();
      onClose();
    } else {
      const j = await res.json().catch(() => ({}));
      setMsg(j.error ?? "Replace failed.");
    }
  }

  async function copyUrl() {
    await navigator.clipboard.writeText(window.location.origin + proxy);
    setMsg("URL copied.");
  }

  return (
    <dialog className="modal modal-open">
      <div className="modal-box max-w-2xl">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <div className="relative aspect-square overflow-hidden rounded-box border border-base-300 bg-base-200">
              {item.url && item.mime?.startsWith("image/") ? (
                <Image src={item.url} alt={item.altText ?? ""} fill className="object-contain" unoptimized />
              ) : (
                <div className="flex h-full items-center justify-center text-base-content/40">
                  <Icon name="file" size={40} />
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className="btn btn-outline btn-sm" onClick={copyUrl}>Copy URL</button>
              <a href={proxy} download className="btn btn-outline btn-sm">Download</a>
              <button className="btn btn-outline btn-sm" onClick={() => replaceRef.current?.click()} disabled={busy}>Replace</button>
              <input ref={replaceRef} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => e.target.files?.[0] && replace(e.target.files[0])} />
            </div>
            {item.usedBy.length > 0 && (
              <div className="mt-4 text-sm">
                <span className="font-medium">Used by</span>
                <ul className="mt-1 space-y-1">
                  {item.usedBy.map((u, i) => (
                    <li key={i}>{u.href ? <a href={u.href} className="link link-primary">{u.label}</a> : <span className="text-base-content/70">{u.label}</span>}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className="grid content-start gap-4">
            {msg && <p className="text-sm text-base-content/70">{msg}</p>}
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Alt text</span>
              <input className="input input-bordered" value={alt} onChange={(e) => setAlt(e.target.value)} />
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Kind</span>
              <select className="select select-bordered" value={kind} onChange={(e) => setKind(e.target.value)}>
                {KINDS.map((k) => <option key={k}>{k}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Visibility</span>
              <select className="select select-bordered" value={vis} onChange={(e) => setVis(e.target.value)}>
                {VIS.map((v) => <option key={v}>{v}</option>)}
              </select>
            </label>
            {vis === "tier" && (
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium">Minimum plan</span>
                <select className="select select-bordered" value={planCode} onChange={(e) => setPlanCode(e.target.value)}>
                  {planOptions.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button className="btn btn-primary" onClick={save} disabled={busy}>
              {busy ? <span className="loading loading-spinner loading-sm" /> : <Icon name="check" size={16} weight="bold" />}
              Save changes
            </button>
          </div>
        </div>
        <div className="modal-action">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
      <button type="button" className="modal-backdrop" onClick={onClose}>close</button>
    </dialog>
  );
}
