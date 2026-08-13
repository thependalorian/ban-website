"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { crmCopy } from "@/lib/copy/crm";
import Link from "next/link";

export function Member360Actions({
  profile,
  pendingMembership,
  applicationId,
}: {
  profile: {
    id: string;
    fullName: string;
    email: string;
    orgName: string | null;
    showInDirectory: boolean;
    role: string;
  };
  pendingMembership: {
    id: string;
    planCode: string;
    amountNad: number;
    seatCount: number;
  } | null;
  applicationId: string | null;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(profile.fullName);
  const [orgName, setOrgName] = useState(profile.orgName ?? "");
  const [showInDirectory, setShowInDirectory] = useState(profile.showInDirectory);
  const [role, setRole] = useState(profile.role);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const [method, setMethod] = useState("eft");
  const [amount, setAmount] = useState(String(pendingMembership?.amountNad ?? 0));
  const [note, setNote] = useState("");
  const [planCode, setPlanCode] = useState(pendingMembership?.planCode ?? "");
  const [seats, setSeats] = useState(pendingMembership?.seatCount ?? 1);

  async function saveProfile() {
    setBusy(true);
    setErr(null);
    try {
      if (role === "admin" && profile.role !== "admin") {
        if (!window.confirm("Grant admin access to this account?")) {
          setBusy(false);
          return;
        }
      }
      const res = await fetch(`/api/admin/profiles/${profile.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          orgName: orgName || null,
          showInDirectory,
          role: role as "member" | "admin",
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      setMsg(crmCopy.profileSave);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function patchMembership(body: Record<string, unknown>) {
    if (!pendingMembership) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/memberships/${pendingMembership.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Update failed.");
      setMsg(crmCopy.toastSaved);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setBusy(false);
    }
  }

  async function postMembership(body: Record<string, unknown>) {
    if (!pendingMembership) return;
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/admin/memberships/${pendingMembership.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Action failed.");
      setMsg(body.action === "manual-pay" ? crmCopy.toastManualPay : crmCopy.toastCancelled);
      setManualOpen(false);
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {pendingMembership && (
        <div className="rounded-box border border-warning/40 bg-warning/10 p-4 text-sm">
          <p className="font-medium">{crmCopy.whatsNextPending}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {applicationId && (
              <Link href={`/admin/applications/${applicationId}`} className="btn btn-sm btn-outline">
                Open application
              </Link>
            )}
            <button
              type="button"
              className="btn btn-sm btn-outline"
              disabled={busy}
              onClick={async () => {
                const url = `${window.location.origin}/signup?email=${encodeURIComponent(profile.email)}`;
                await navigator.clipboard.writeText(url);
                setMsg(crmCopy.copied);
              }}
            >
              {crmCopy.copyPayLink}
            </button>
            <button type="button" className="btn btn-sm btn-primary" disabled={busy} onClick={() => setManualOpen(true)}>
              {crmCopy.manualPay}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost text-error"
              disabled={busy}
              onClick={() => postMembership({ action: "cancel" })}
            >
              {crmCopy.cancelPending}
            </button>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            <input className="input input-bordered input-sm" value={planCode} onChange={(e) => setPlanCode(e.target.value)} placeholder="plan code" />
            <input
              type="number"
              className="input input-bordered input-sm"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="fee"
            />
            <input
              type="number"
              className="input input-bordered input-sm"
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
              placeholder="seats"
            />
            <button
              type="button"
              className="btn btn-sm btn-outline sm:col-span-3"
              disabled={busy}
              onClick={() => patchMembership({ planCode, amountNad: amount, seatCount: seats })}
            >
              Update pending offer
            </button>
          </div>
          {manualOpen && (
            <div className="mt-4 grid gap-2 rounded-box border border-base-300 bg-base-100 p-3">
              <select className="select select-bordered select-sm" value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="eft">EFT</option>
                <option value="cash">Cash</option>
                <option value="scholarship">Scholarship</option>
                <option value="waived">Waived</option>
              </select>
              <input className="input input-bordered input-sm" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <textarea className="textarea textarea-bordered textarea-sm" value={note} onChange={(e) => setNote(e.target.value)} />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                disabled={busy}
                onClick={() =>
                  postMembership({
                    action: "manual-pay",
                    method,
                    amountNad: amount,
                    waived: method === "waived",
                    note,
                  })
                }
              >
                {crmCopy.confirmManualPay}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="rounded-box border border-base-300 bg-base-100 p-6">
        <h2 className="text-lg font-semibold">Edit profile</h2>
        {msg && <p className="mt-2 text-sm text-success">{msg}</p>}
        {err && <p className="mt-2 text-sm text-error">{err}</p>}
        <div className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm">
            <span>Full name</span>
            <input className="input input-bordered" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm">
            <span>Organisation</span>
            <input className="input input-bordered" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="checkbox checkbox-sm" checked={showInDirectory} onChange={(e) => setShowInDirectory(e.target.checked)} />
            Show in member directory
          </label>
          <label className="grid gap-1 text-sm">
            <span>Role</span>
            <select className="select select-bordered" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </label>
          <button type="button" className="btn btn-outline btn-sm self-start" disabled={busy} onClick={saveProfile}>
            {crmCopy.profileSave}
          </button>
        </div>
      </div>
    </div>
  );
}
