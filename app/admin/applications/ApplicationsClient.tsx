"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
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
  planLabel: string | null;
  proposedAmount: string | null;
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
  const searchParams = useSearchParams();
  const viewParam = searchParams.get("view") ?? "all";
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(
    viewParam === "under_review" ? "under_review" : viewParam === "fee_due" ? "fee_due" : "all",
  );
  const [view, setView] = useState(viewParam);
  const [q, setQ] = useState("");
  const copy = applicationCopy.admin;

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return initial.filter((r) => {
      if (view === "awaiting_plan") {
        if (!["approved", "fee_due"].includes(r.statusCode) || r.planLabel) return false;
      } else if (view === "fee_due" && r.statusCode !== "fee_due") return false;
      else if (view === "under_review" && !["submitted", "under_review", "more_info"].includes(r.statusCode))
        return false;

      if (typeFilter !== "all" && r.typeCode !== typeFilter) return false;
      if (statusFilter !== "all" && r.statusCode !== statusFilter) return false;
      if (query) {
        const hay = `${r.name} ${r.email} ${r.reference}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  }, [initial, typeFilter, statusFilter, view, q]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input
          className="input input-bordered input-sm w-full max-w-xs"
          placeholder="Search name, email, reference"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-label="Search applications"
        />
        <select
          className="select select-bordered select-sm"
          value={view}
          onChange={(e) => {
            setView(e.target.value);
            if (e.target.value === "all") setStatusFilter("all");
          }}
          aria-label="Saved view"
        >
          <option value="all">All applications</option>
          <option value="under_review">Needs review</option>
          <option value="awaiting_plan">Awaiting plan</option>
          <option value="fee_due">Fee due</option>
        </select>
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
                <th>{copy.plan}</th>
                <th>{copy.proposedFee}</th>
                <th>{copy.status}</th>
                <th>{copy.submitted}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const awaitingPlan = ["approved", "fee_due"].includes(r.statusCode) && !r.planLabel;
                const aging =
                  r.statusCode === "fee_due" &&
                  Date.now() - new Date(r.createdAt).getTime() > 7 * 24 * 60 * 60 * 1000;
                return (
                  <tr key={r.id} className={awaitingPlan || aging ? "bg-warning/5" : undefined}>
                    <td className="font-mono text-sm">{r.reference}</td>
                    <td>
                      <div className="font-medium">{r.name}</div>
                      <div className="text-xs text-base-content/70">{r.email}</div>
                    </td>
                    <td>{typeLabel(r.typeCode)}</td>
                    <td className="text-sm">
                      {r.planLabel ?? "—"}
                      {awaitingPlan ? <span className="badge badge-warning badge-xs ml-2">No plan</span> : null}
                    </td>
                    <td className="text-sm">{r.proposedAmount ? `NAD ${r.proposedAmount}` : "—"}</td>
                    <td>
                      <span className={`badge badge-sm ${statusBadge[r.statusCode] ?? "badge-ghost"}`}>
                        {statusLabel(r.statusCode)}
                      </span>
                      {aging ? <span className="badge badge-ghost badge-xs ml-1">7d+</span> : null}
                    </td>
                    <td className="whitespace-nowrap text-sm">{r.createdAt.slice(0, 10)}</td>
                    <td>
                      <Link href={`/admin/applications/${r.id}`} className="btn btn-ghost btn-xs">
                        {copy.open}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
