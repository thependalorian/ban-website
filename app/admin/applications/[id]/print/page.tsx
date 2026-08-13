import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/features/applications/PrintButton";
import { getApplicationById, listApplicationDocuments } from "@/lib/applications/queries";
import { answerRows, documentLabel, statusLabel, typeLabel } from "@/lib/applications/display";
import type { ApplicationAnswers } from "@/lib/applications/types";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";

export const dynamic = "force-dynamic";

export default async function ApplicationPrintPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await getApplicationById(id);
  if (!row) notFound();
  const docs = await listApplicationDocuments(row.id);
  const answers = (row.answers ?? {}) as ApplicationAnswers;
  const signatureDoc = docs.find((d) => d.typeCode === "signature");
  const signatureSrc = answers.signatureDataUrl ?? (signatureDoc ? `/api/media/${signatureDoc.mediaId}` : null);
  const plans = await loadMembershipPlans();

  return (
    <div className="mx-auto max-w-3xl bg-base-100 p-8 text-base-content">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link href={`/admin/applications/${row.id}`} className="btn btn-ghost btn-sm">
          Back
        </Link>
        <PrintButton />
      </div>
      <h1 className="text-2xl font-bold">BAN membership application</h1>
      <p className="mt-1 text-sm">
        {typeLabel(row.typeCode)} · {row.reference} · {statusLabel(row.statusCode)}
      </p>
      <dl className="mt-8 grid gap-3 text-sm">
        <PrintRow label="Name" value={`${row.contactFirstName} ${row.contactLastName}`} />
        <PrintRow label="Email" value={row.contactEmail} />
        <PrintRow label="Phone" value={row.contactPhone ?? "—"} />
        <PrintRow label="Legal name" value={row.legalName ?? "—"} />
        <PrintRow label="Registration" value={row.registrationNumber ?? "—"} />
        <PrintRow label="Membership plan" value={row.planCode ? planLabel(plans, row.planCode) : "—"} />
        <PrintRow label="Proposed fee" value={row.proposedAmount ? `${row.currencyCode} ${row.proposedAmount}` : "—"} />
        {answerRows(row.typeCode, answers).map((item) => (
          <PrintRow key={item.label} label={item.label} value={item.value} />
        ))}
        <PrintRow label="Signed by" value={row.signedName ?? "—"} />
        {signatureSrc ? (
          <div className="grid gap-1 border-b border-base-200 py-2 sm:grid-cols-[12rem_1fr]">
            <dt className="font-medium">Signature</dt>
            <dd>
              <img
                src={signatureSrc}
                alt="Applicant signature"
                className="h-[72px] w-[196px] border border-base-300 object-contain"
              />
            </dd>
          </div>
        ) : null}
        <PrintRow
          label="Documents"
          value={docs.length ? docs.map((d) => documentLabel(d.typeCode, row.typeCode)).join(", ") : "None"}
        />
      </dl>
      <p className="mt-10 text-xs text-base-content/70">
        Blockchain Association of Namibia. Membership is not a licence, endorsement, or virtual-asset product.
      </p>
    </div>
  );
}

function PrintRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 border-b border-base-200 py-2 sm:grid-cols-[12rem_1fr]">
      <dt className="font-medium">{label}</dt>
      <dd className="whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
