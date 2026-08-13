"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ACTIVITY_KINDS, type ApplicationStatusCode, type CatalogOption } from "@/lib/applications/catalog";
import { nextStatuses } from "@/lib/applications/status";
import { statusLabel } from "@/lib/applications/display";
import { plansCopy } from "@/lib/copy/plans";
import { crmCopy } from "@/lib/copy/crm";
import type { MembershipPlanMeta } from "@/lib/memberships/plans";

export type PlanOption = {
  code: string;
  label: string;
  meta: MembershipPlanMeta;
};

type MembershipSummary = {
  id: string;
  status: string;
  planCode: string;
  amountNad: number;
  seatCount: number;
} | null;

function stepIndex(statusCode: string, hasOffer: boolean, hasMembership: boolean, membershipStatus: string | null) {
  if (membershipStatus === "active" || statusCode === "activated") return 5;
  if (hasMembership) return 4;
  if (statusCode === "approved" || statusCode === "fee_due") return hasOffer ? 3 : 2;
  if (hasOffer && (statusCode === "under_review" || statusCode === "more_info" || statusCode === "submitted")) return 2;
  if (statusCode === "under_review" || statusCode === "more_info") return 1;
  return 0;
}

const STEP_LABELS = [
  crmCopy.steps.submitted,
  crmCopy.steps.underReview,
  crmCopy.steps.offer,
  crmCopy.steps.approved,
  crmCopy.steps.converted,
  crmCopy.steps.paid,
];

export function ApplicationDetailClient({
  id,
  contactEmail,
  contactName,
  statusCode,
  hasMembership,
  membership,
  planCode,
  proposedAmount,
  planOptions,
  activityKinds = ACTIVITY_KINDS,
  recentNotes = [],
}: {
  id: string;
  contactEmail: string;
  contactName: string;
  statusCode: string;
  hasMembership: boolean;
  membership: MembershipSummary;
  planCode: string | null;
  proposedAmount: string | null;
  planOptions: PlanOption[];
  activityKinds?: CatalogOption[];
  recentNotes?: { typeCode: string; body: string; createdAt: string }[];
}) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [activityType, setActivityType] = useState("note");
  const [activityBody, setActivityBody] = useState("");
  const [selectedPlan, setSelectedPlan] = useState(membership?.planCode ?? planCode ?? "");
  const [fee, setFee] = useState(
    membership ? String(membership.amountNad) : proposedAmount ?? "",
  );
  const [seats, setSeats] = useState(membership?.seatCount ?? 1);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualMethod, setManualMethod] = useState("eft");
  const [manualAmount, setManualAmount] = useState(membership ? String(membership.amountNad) : fee);
  const [manualNote, setManualNote] = useState("");

  const next = nextStatuses(statusCode as ApplicationStatusCode);
  const pending = membership?.status === "pending";
  const active = membership?.status === "active";
  const hasOffer = Boolean((selectedPlan || planCode) && (fee !== "" || proposedAmount));
  const currentStep = stepIndex(statusCode, hasOffer, !!membership, membership?.status ?? null);

  const selectedPlanMeta = useMemo(
    () => planOptions.find((p) => p.code === selectedPlan)?.meta,
    [planOptions, selectedPlan],
  );

  const offerComplete = selectedPlan.length > 0 && fee.trim().length > 0 && parseFloat(fee) >= 0;

  function flash(msg: string) {
    setSuccess(msg);
    setError(null);
  }

  function onPlanChange(code: string) {
    setSelectedPlan(code);
    const plan = planOptions.find((p) => p.code === code);
    if (plan) setFee(plan.meta.amount_nad);
  }

  async function saveOffer() {
    setBusy(true);
    setError(null);
    try {
      if (pending && membership) {
        const res = await fetch(`/api/admin/memberships/${membership.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planCode: selectedPlan,
            amountNad: fee,
            seatCount: seats,
          }),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? "Could not save offer.");
      } else {
        const res = await fetch(`/api/admin/applications/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ planCode: selectedPlan, proposedAmount: fee }),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) throw new Error(json.error ?? "Could not save offer.");
      }
      flash(crmCopy.toastSaved);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save offer.");
    } finally {
      setBusy(false);
    }
  }

  async function changeStatus(to: string) {
    if (to === "approved" && !offerComplete) {
      setError(crmCopy.toastOfferWarning);
      return;
    }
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
      flash(crmCopy.toastStatus);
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
      flash(crmCopy.toastSaved);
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
      flash(crmCopy.toastConverted);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create membership.");
    } finally {
      setBusy(false);
    }
  }

  async function copyPayLink() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/applications/${id}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pay-link" }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error ?? "Could not build link.");
      await navigator.clipboard.writeText(json.url);
      flash(crmCopy.copied);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not copy link.");
    } finally {
      setBusy(false);
    }
  }

  async function notifyApplicant() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/applications/${id}/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "email" }),
      });
      const json = (await res.json()) as {
        sent?: boolean;
        mailto?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(json.error ?? "Notify failed.");
      if (json.sent) flash(crmCopy.emailSent);
      else if (json.mailto) {
        window.location.href = json.mailto;
        flash(crmCopy.emailMailto);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Notify failed.");
    } finally {
      setBusy(false);
    }
  }

  async function cancelPending() {
    if (!membership || !window.confirm("Cancel this pending membership?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/memberships/${membership.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", note: note || undefined }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Cancel failed.");
      flash(crmCopy.toastCancelled);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cancel failed.");
    } finally {
      setBusy(false);
    }
  }

  async function recordManualPay() {
    if (!membership) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/memberships/${membership.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "manual-pay",
          method: manualMethod,
          amountNad: manualAmount,
          waived: manualMethod === "waived",
          note: manualNote || undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Manual pay failed.");
      setManualOpen(false);
      flash(crmCopy.toastManualPay);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Manual pay failed.");
    } finally {
      setBusy(false);
    }
  }

  async function activePlanChange() {
    if (!membership || !active) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/memberships/${membership.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode: selectedPlan, seatCount: seats, note: note || "Plan updated" }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Update failed.");
      flash(crmCopy.toastSaved);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function setMembershipStatus(status: "lapsed" | "cancelled") {
    if (!membership) return;
    if (!window.confirm(`Mark membership as ${status}?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/memberships/${membership.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, note: note || undefined }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Update failed.");
      flash(crmCopy.toastSaved);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  const canEditOffer = !hasMembership || pending;

  return (
    <div className="space-y-6 print:hidden">
      <ol className="flex flex-wrap gap-2 text-xs">
        {STEP_LABELS.map((label, i) => (
          <li
            key={label}
            className={`rounded-full px-3 py-1 ${
              i === currentStep
                ? "bg-primary text-primary-content"
                : i < currentStep
                  ? "bg-success/20 text-success"
                  : "bg-base-200 text-base-content/60"
            }`}
          >
            {i + 1}. {label}
          </li>
        ))}
      </ol>

      {success && (
        <div role="status" className="alert alert-success text-sm">
          <span>{success}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="alert alert-error text-sm">
          <span>{error}</span>
        </div>
      )}

      {pending && (
        <div className="rounded-box border border-warning/40 bg-warning/10 p-4 text-sm">{crmCopy.whatsNextPending}</div>
      )}
      {active && (
        <div className="rounded-box border border-success/40 bg-success/10 p-4 text-sm">{crmCopy.whatsNextActive}</div>
      )}

      <div className="rounded-box border border-base-300 bg-base-100 p-6">
        <h2 className="text-lg font-semibold">{plansCopy.offerTitle}</h2>
        <p className="mt-1 text-sm text-base-content/70">{plansCopy.offerLead}</p>

        <div className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm">
            <span className="font-medium">{plansCopy.plan}</span>
            <select
              className="select select-bordered"
              value={selectedPlan}
              onChange={(e) => onPlanChange(e.target.value)}
              disabled={!canEditOffer && !active}
            >
              <option value="">Select a plan</option>
              {planOptions.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            <span className="font-medium">{plansCopy.fee}</span>
            <input
              type="number"
              min="0"
              step="0.01"
              className="input input-bordered"
              value={fee}
              onChange={(e) => setFee(e.target.value)}
              disabled={!canEditOffer}
            />
            <span className="text-xs text-base-content/60">Use 0 for scholarship or waived fee.</span>
          </label>
          {(pending || active) && (
            <label className="grid gap-1 text-sm">
              <span className="font-medium">{crmCopy.seats}</span>
              <input
                type="number"
                min="1"
                max="500"
                className="input input-bordered"
                value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}
              />
            </label>
          )}
          {selectedPlanMeta?.benefits?.length ? (
            <ul className="mt-1 space-y-1 text-sm text-base-content/75">
              {selectedPlanMeta.benefits.map((b) => (
                <li key={b}>· {b}</li>
              ))}
            </ul>
          ) : null}
          {canEditOffer && (
            <button type="button" className="btn btn-outline btn-sm self-start" disabled={busy || !offerComplete} onClick={saveOffer}>
              {plansCopy.saveOffer}
            </button>
          )}
          {active && (
            <button type="button" className="btn btn-outline btn-sm self-start" disabled={busy || !selectedPlan} onClick={activePlanChange}>
              {crmCopy.changePlan}
            </button>
          )}
        </div>
      </div>

      <div className="rounded-box border border-base-300 bg-base-100 p-6">
        <h2 className="text-lg font-semibold">Review</h2>
        <p className="mt-1 text-sm text-base-content/70">Current status: {statusLabel(statusCode)}</p>

        <label className="mt-4 grid gap-2 text-sm">
          <span className="font-medium">Note for status change</span>
          <textarea className="textarea textarea-bordered" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          {next
            .filter((s) => s !== "rejected")
            .map((s) => (
              <button key={s} type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => changeStatus(s)}>
                Mark {statusLabel(s).toLowerCase()}
              </button>
            ))}
          {next.includes("rejected") && (
            <button type="button" className="btn btn-sm btn-outline btn-error" disabled={busy} onClick={() => changeStatus("rejected")}>
              Mark rejected
            </button>
          )}
          {next.length === 0 && !pending && !active && (
            <p className="text-sm text-base-content/70">No further status changes from here.</p>
          )}
        </div>

        {(statusCode === "approved" || statusCode === "fee_due") && !hasMembership && (
          <div className="mt-4">
            <button type="button" className="btn btn-primary btn-sm" disabled={busy || !offerComplete} onClick={convert}>
              Create pending membership
            </button>
            {!offerComplete && (
              <p className="mt-2 text-xs text-base-content/60">{plansCopy.convertRequiresOffer}</p>
            )}
          </div>
        )}

        {pending && membership && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={copyPayLink}>
              {crmCopy.copyPayLink}
            </button>
            <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={notifyApplicant}>
              {crmCopy.sendEmail}
            </button>
            <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => setManualOpen(true)}>
              {crmCopy.manualPay}
            </button>
            <button type="button" className="btn btn-ghost btn-sm text-error" disabled={busy} onClick={cancelPending}>
              {crmCopy.cancelPending}
            </button>
          </div>
        )}

        {active && (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => setMembershipStatus("lapsed")}>
              {crmCopy.lapse}
            </button>
            <button type="button" className="btn btn-ghost btn-sm text-error" disabled={busy} onClick={() => setMembershipStatus("cancelled")}>
              {crmCopy.cancelActive}
            </button>
          </div>
        )}

        {manualOpen && (
          <div className="mt-4 rounded-box border border-base-300 bg-base-200/50 p-4">
            <h3 className="font-semibold">{crmCopy.manualPay}</h3>
            <p className="mt-1 text-sm text-base-content/70">{crmCopy.manualPayLead}</p>
            <div className="mt-3 grid gap-3">
              <label className="grid gap-1 text-sm">
                <span>{crmCopy.method}</span>
                <select className="select select-bordered select-sm" value={manualMethod} onChange={(e) => setManualMethod(e.target.value)}>
                  <option value="eft">EFT</option>
                  <option value="cash">Cash</option>
                  <option value="scholarship">Scholarship</option>
                  <option value="waived">Waived</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="grid gap-1 text-sm">
                <span>{crmCopy.amount}</span>
                <input
                  type="number"
                  min="0"
                  className="input input-bordered input-sm"
                  value={manualAmount}
                  onChange={(e) => setManualAmount(e.target.value)}
                  disabled={manualMethod === "waived"}
                />
              </label>
              <label className="grid gap-1 text-sm">
                <span>{crmCopy.note}</span>
                <textarea className="textarea textarea-bordered textarea-sm" rows={2} value={manualNote} onChange={(e) => setManualNote(e.target.value)} />
              </label>
              <div className="flex gap-2">
                <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={recordManualPay}>
                  {crmCopy.confirmManualPay}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setManualOpen(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="divider" />

        <h3 className="font-semibold">Recent activity</h3>
        {recentNotes.length === 0 ? (
          <p className="mt-2 text-sm text-base-content/60">No CRM notes yet.</p>
        ) : (
          <ul className="mt-2 max-h-40 space-y-2 overflow-y-auto text-sm">
            {recentNotes.slice(0, 5).map((n, i) => (
              <li key={`${n.createdAt}-${i}`}>
                <span className="font-medium capitalize">{n.typeCode}</span>
                <span className="text-base-content/60"> · {new Date(n.createdAt).toLocaleString("en-NA")}</span>
                <p className="whitespace-pre-wrap">{n.body}</p>
              </li>
            ))}
          </ul>
        )}

        <h3 className="mt-4 font-semibold">Add CRM activity</h3>
        <div className="mt-3 grid gap-3">
          <select className="select select-bordered select-sm" value={activityType} onChange={(e) => setActivityType(e.target.value)}>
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
        <p className="mt-3 text-xs text-base-content/50">
          Applicant: {contactName} · {contactEmail}
        </p>
      </div>
    </div>
  );
}
