"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ApplicationAnswers } from "@/lib/applications/types";

export function AdminApplicationExtras({
  applicationId,
  typeCode,
  answers,
  docsOnly = false,
}: {
  applicationId: string;
  typeCode: string;
  answers: ApplicationAnswers;
  docsOnly?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [occupation, setOccupation] = useState(String(answers.occupation ?? ""));
  const [whyJoin, setWhyJoin] = useState(String(answers.whyJoin ?? ""));
  const [orgDesc, setOrgDesc] = useState(String(answers.organisationDescription ?? ""));
  const [docType, setDocType] = useState("supporting");
  const [file, setFile] = useState<File | null>(null);

  async function saveAnswers() {
    setBusy(true);
    setError(null);
    try {
      const patchAnswers: ApplicationAnswers =
        typeCode === "corporate"
          ? { organisationDescription: orgDesc }
          : { occupation, whyJoin };
      const res = await fetch(`/api/admin/applications/${applicationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: patchAnswers }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Save failed.");
      setSuccess("Answers updated.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadDoc() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const form = new FormData();
      form.set("typeCode", docType);
      form.set("file", file);
      const res = await fetch(`/api/admin/applications/${applicationId}/documents`, {
        method: "POST",
        body: form,
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Upload failed.");
      setFile(null);
      setSuccess("Document uploaded.");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  if (docsOnly) {
    return (
      <div className="mt-4 border-t border-base-200 pt-4">
        {error && <p className="mb-2 text-sm text-error">{error}</p>}
        {success && <p className="mb-2 text-sm text-success">{success}</p>}
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-sm">
            <span>Type</span>
            <select className="select select-bordered select-sm" value={docType} onChange={(e) => setDocType(e.target.value)}>
              <option value="supporting">Supporting</option>
              <option value="identity">Identity</option>
              <option value="company_registration">Company registration</option>
              <option value="proof_of_address">Proof of address</option>
              <option value="other">Other</option>
            </select>
          </label>
          <input type="file" className="file-input file-input-bordered file-input-sm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <button type="button" className="btn btn-sm btn-outline" disabled={busy || !file} onClick={uploadDoc}>
            Upload document
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6 border-t border-base-200 pt-4">
      <h3 className="font-medium">Edit key answers</h3>
      {error && <p className="mt-2 text-sm text-error">{error}</p>}
      {success && <p className="mt-2 text-sm text-success">{success}</p>}
      <div className="mt-3 grid gap-3">
        {typeCode === "corporate" ? (
          <label className="grid gap-1 text-sm">
            <span>Organisation description</span>
            <textarea className="textarea textarea-bordered" rows={3} value={orgDesc} onChange={(e) => setOrgDesc(e.target.value)} />
          </label>
        ) : (
          <>
            <label className="grid gap-1 text-sm">
              <span>Occupation</span>
              <input className="input input-bordered" value={occupation} onChange={(e) => setOccupation(e.target.value)} />
            </label>
            <label className="grid gap-1 text-sm">
              <span>Why join</span>
              <textarea className="textarea textarea-bordered" rows={3} value={whyJoin} onChange={(e) => setWhyJoin(e.target.value)} />
            </label>
          </>
        )}
        <button type="button" className="btn btn-sm btn-outline self-start" disabled={busy} onClick={saveAnswers}>
          Save answer edits
        </button>
      </div>
    </div>
  );
}
