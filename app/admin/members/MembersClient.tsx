"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/EmptyState";

export type MemberListRow = {
  id: string;
  name: string;
  email: string;
  planLabel: string;
  planCode: string;
  status: string;
  seatCount: number;
  membershipCount: number;
};

export function MembersClient({ initial }: { initial: MemberListRow[] }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [plan, setPlan] = useState("all");

  const plans = useMemo(() => {
    const map = new Map<string, string>();
    for (const r of initial) map.set(r.planCode, r.planLabel);
    return [...map.entries()];
  }, [initial]);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return initial.filter((r) => {
      if (status !== "all" && r.status !== status) return false;
      if (plan !== "all" && r.planCode !== plan) return false;
      if (query && !`${r.name} ${r.email}`.toLowerCase().includes(query)) return false;
      return true;
    });
  }, [initial, q, status, plan]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className="input input-bordered input-sm w-full max-w-xs"
          placeholder="Search name or email"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select className="select select-bordered select-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="active">Active</option>
          <option value="lapsed">Lapsed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select className="select select-bordered select-sm" value={plan} onChange={(e) => setPlan(e.target.value)}>
          <option value="all">All plans</option>
          {plans.map(([code, label]) => (
            <option key={code} value={code}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {initial.length === 0 ? (
        <EmptyState icon="users" title="No members yet" description="Converted applications appear here." />
      ) : rows.length === 0 ? (
        <EmptyState icon="users" title="No matches" description="Try a different search or filter." />
      ) : (
        <div className="overflow-x-auto rounded-box border border-base-300">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Plan</th>
                <th>Status</th>
                <th>Seats</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    {row.name}
                    {row.membershipCount > 1 ? (
                      <span className="ml-2 text-xs text-base-content/50">{row.membershipCount} memberships</span>
                    ) : null}
                  </td>
                  <td>{row.email}</td>
                  <td>{row.planLabel}</td>
                  <td>{row.status}</td>
                  <td>{row.seatCount}</td>
                  <td>
                    <Link href={`/admin/members/${row.id}`} className="link link-primary">
                      Open 360
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
