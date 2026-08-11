"use client";

import { useState } from "react";

export type LeadRow = {
  id: string;
  name: string;
  email: string;
  type: string;
  message: string | null;
  status: string;
  createdAt: string;
};

const statusBadge: Record<string, string> = {
  new: "badge-primary",
  contacted: "badge-warning",
  closed: "badge-ghost",
};

// Interactive triage table: admins move each lead through new -> contacted -> closed.
export function LeadsClient({ initial }: { initial: LeadRow[] }) {
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function setStatus(id: string, status: string) {
    setBusyId(id);
    setError(null);
    const prev = rows;
    setRows((r) => r.map((l) => (l.id === id ? { ...l, status } : l)));
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Update failed.");
      }
    } catch (e) {
      setRows(prev);
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      {error && (
        <div role="alert" className="alert alert-error mb-4 text-sm">
          <span>{error}</span>
        </div>
      )}
      <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Type</th>
              <th>Message</th>
              <th>Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => (
              <tr key={l.id}>
                <td className="font-medium">{l.name}</td>
                <td>
                  <a href={`mailto:${l.email}`} className="link link-hover">
                    {l.email}
                  </a>
                </td>
                <td>
                  <span className="badge badge-ghost badge-sm capitalize">{l.type}</span>
                </td>
                <td className="max-w-64">
                  <span className="line-clamp-2 text-sm text-base-content/70">{l.message ?? ""}</span>
                </td>
                <td className="whitespace-nowrap text-sm">{l.createdAt.slice(0, 10)}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <span className={`badge badge-sm capitalize ${statusBadge[l.status] ?? "badge-ghost"}`}>
                      {l.status}
                    </span>
                    <select
                      className="select select-bordered select-xs"
                      value={l.status}
                      disabled={busyId === l.id}
                      onChange={(e) => setStatus(l.id, e.target.value)}
                      aria-label={`Status for ${l.name}`}
                    >
                      <option value="new">new</option>
                      <option value="contacted">contacted</option>
                      <option value="closed">closed</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
