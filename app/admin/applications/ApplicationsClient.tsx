"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { APPLICATION_STATUSES, APPLICATION_TYPES } from "@/lib/applications/catalog";
import { statusLabel, typeLabel } from "@/lib/applications/display";
import { applicationCopy } from "@/lib/copy/applications";
import { EmptyState } from "@/components/ui/EmptyState";

export type ApplicationListRow = {
  id: string;
  reference: string;
  typeCode: string;
  statusCode: string;
  name: string;
  email: string;
  createdAt: string;
};

const statusBadge: Record<string, string> = {
  submitted: "badge-primary",
  under_review: "badge-warning",
  more_info: "badge-info",
  approved: "badge-success",
  fee_due: "badge-warning",
  activated: "badge-success",
  rejected: "badge-error",
  withdrawn: "badge-ghost",
};

export function ApplicationsClient({ initial }: { initial: ApplicationListRow[] }) {
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const copy = applicationCopy.admin;

  const rows = useMemo(
    () =>
      initial.filter((r) => {
        if (typeFilter !== "all" && r.typeCode !== typeFilter) return false;
        if (statusFilter !== "all" && r.statusCode !== statusFilter) return false;
        return true;
      }),
    [initial, typeFilter, statusFilter],
  );

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <select
          className="select select-bordered select-sm"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          aria-label={copy.filterType}
        >
          <option value="all">{copy.allTypes}</option>
          {APPLICATION_TYPES.map((t) => (
            <option key={t.code} value={t.code}>
              {t.label}
            </option>
          ))}
        </select>
        <select
          className="select select-bordered select-sm"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label={copy.filterStatus}
        >
          <option value="all">{copy.allStatuses}</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s.code} value={s.code}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
      {initial.length === 0 ? (
        <EmptyState icon="file" title={copy.emptyTitle} description={copy.emptyDescription} />
      ) : rows.length === 0 ? (
        <EmptyState icon="file" title={copy.emptyFilterTitle} description={copy.emptyFilterDescription} />
      ) : (
        <div className="table-scroll overflow-x-auto rounded-box border border-base-300 bg-base-100">
          <table className="table">
            <thead>
              <tr>
                <th>{copy.reference}</th>
                <th>{copy.applicant}</th>
                <th>{copy.type}</th>
                <th>{copy.status}</th>
                <th>{copy.submitted}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="font-mono text-sm">{r.reference}</td>
                  <td>
                    <div className="font-medium">{r.name}</div>
                    <div className="text-xs text-base-content/70">{r.email}</div>
                  </td>
                  <td>{typeLabel(r.typeCode)}</td>
                  <td>
                    <span className={`badge badge-sm ${statusBadge[r.statusCode] ?? "badge-ghost"}`}>
                      {statusLabel(r.statusCode)}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-sm">{r.createdAt.slice(0, 10)}</td>
                  <td>
                    <Link href={`/admin/applications/${r.id}`} className="btn btn-ghost btn-xs">
                      {copy.open}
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
