"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ACTIVITY_KINDS, type ApplicationStatusCode, type CatalogOption } from "@/lib/applications/catalog";
import { nextStatuses } from "@/lib/applications/status";
import { statusLabel } from "@/lib/applications/display";

export function ApplicationDetailClient({
  id,
  statusCode,
  hasMembership,
  activityKinds = ACTIVITY_KINDS,
}: {
  id: string;
  statusCode: string;
  hasMembership: boolean;
  activityKinds?: CatalogOption[];
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [activityType, setActivityType] = useState("note");
  const [activityBody, setActivityBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const next = nextStatuses(statusCode as ApplicationStatusCode);

  async function changeStatus(to: string) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/applications/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusCode: to, note }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Update failed.");
      setNote("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function addNote() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/applications/${id}/activities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ typeCode: activityType, body: activityBody }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not add note.");
      setActivityBody("");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not add note.");
    } finally {
      setBusy(false);
    }
  }

  async function convert() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/applications/${id}/convert`, { method: "POST" });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Could not create membership.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create membership.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-box border border-base-300 bg-base-100 p-6 print:hidden">
      <h2 className="text-lg font-semibold">Review</h2>
      <p className="mt-1 text-sm text-base-content/70">Current status: {statusLabel(statusCode)}</p>

      {error && (
        <div role="alert" className="alert alert-error mt-4 text-sm">
          <span>{error}</span>
        </div>
      )}

      <label className="mt-4 grid gap-2 text-sm">
        <span className="font-medium">Note for status change</span>
        <textarea
          className="textarea textarea-bordered"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        {next.map((s) => (
          <button key={s} type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => changeStatus(s)}>
            Mark {statusLabel(s).toLowerCase()}
          </button>
        ))}
        {next.length === 0 && <p className="text-sm text-base-content/70">No further status changes from here.</p>}
      </div>

      {(statusCode === "approved" || statusCode === "fee_due") && !hasMembership && (
        <button type="button" className="btn btn-outline btn-sm mt-4" disabled={busy} onClick={convert}>
          Create pending membership
        </button>
      )}

      <div className="divider" />

      <h3 className="font-semibold">Add CRM activity</h3>
      <div className="mt-3 grid gap-3">
        <select
          className="select select-bordered select-sm"
          value={activityType}
          onChange={(e) => setActivityType(e.target.value)}
        >
          {activityKinds.map((k) => (
            <option key={k.code} value={k.code}>
              {k.label}
            </option>
          ))}
        </select>
        <textarea
          className="textarea textarea-bordered"
          rows={3}
          value={activityBody}
          onChange={(e) => setActivityBody(e.target.value)}
          placeholder="Call notes, email summary, or review comment"
        />
        <button type="button" className="btn btn-sm btn-outline self-start" disabled={busy || activityBody.trim().length < 2} onClick={addNote}>
          Save activity
        </button>
      </div>
    </div>
  );
}
