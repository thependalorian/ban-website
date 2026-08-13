import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import {
  getApplicationById,
  listActivities,
  listApplicationDocuments,
  listStatusLog,
} from "@/lib/applications/queries";
import { answerRows, documentLabel, statusLabel, typeLabel } from "@/lib/applications/display";
import type { ApplicationAnswers } from "@/lib/applications/types";
import { ApplicationDetailClient } from "./ApplicationDetailClient";
import { AdminApplicationExtras } from "@/components/features/admin/AdminApplicationExtras";
import { loadApplicationCatalog } from "@/lib/applications/typeCatalog";
import { loadMembershipPlans, planLabel, plansForApplicationType } from "@/lib/memberships/plans";
import { plansCopy } from "@/lib/copy/plans";
import { db } from "@/lib/db";
import { memberships } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const row = await getApplicationById(id);
  if (!row) notFound();

  const [docs, log, activities, catalog, membershipPlans] = await Promise.all([
    listApplicationDocuments(row.id),
    listStatusLog(row.id),
    listActivities(row.id),
    loadApplicationCatalog(),
    loadMembershipPlans(),
  ]);

  let membership = null;
  if (row.membershipId) {
    const [m] = await db.select().from(memberships).where(eq(memberships.id, row.membershipId)).limit(1);
    if (m) {
      membership = {
        id: m.id,
        status: m.status,
        planCode: m.planCode,
        amountNad: m.amountNad,
        seatCount: m.seatCount,
      };
    }
  }

  const answers = (row.answers ?? {}) as ApplicationAnswers;
  const signatureDoc = docs.find((d) => d.typeCode === "signature");
  const signatureSrc = answers.signatureDataUrl ?? (signatureDoc ? `/api/media/${signatureDoc.mediaId}` : null);

  return (
    <div>
      <PageHero
        title={row.legalName || `${row.contactFirstName} ${row.contactLastName}`}
        lead={`${typeLabel(row.typeCode)} application ${row.reference} · ${statusLabel(row.statusCode)}`}
      />
      <div className="space-y-8 p-8">
        <div className="flex flex-wrap gap-2 print:hidden">
          <Link href="/admin/applications" className="btn btn-ghost btn-sm">
            Back to list
          </Link>
          <a href={`/api/admin/applications/${row.id}/pdf`} className="btn btn-outline btn-sm">
            Download PDF
          </a>
          <Link href={`/admin/applications/${row.id}/print`} className="btn btn-outline btn-sm">
            Print view
          </Link>
        </div>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-box border border-base-300 bg-base-100 p-6">
              <h2 className="text-lg font-semibold">Contact</h2>
              <dl className="mt-4 grid gap-3 text-sm">
                <Row label="Name" value={`${row.contactFirstName} ${row.contactLastName}`} />
                <Row label="Email" value={row.contactEmail} />
                <Row label="Phone" value={row.contactPhone ?? "—"} />
                <Row label="Position" value={row.contactPosition ?? "—"} />
                <Row label="Legal name" value={row.legalName ?? "—"} />
                <Row label="Trading name" value={row.tradingName ?? "—"} />
                <Row label="Registration" value={row.registrationNumber ?? "—"} />
                <Row
                  label={plansCopy.planLabel}
                  value={row.planCode ? planLabel(membershipPlans, row.planCode) : "—"}
                />
                <Row
                  label={plansCopy.proposedFee}
                  value={row.proposedAmount ? `${row.currencyCode} ${row.proposedAmount}` : "—"}
                />
                <Row label="Signed by" value={row.signedName ?? "—"} />
                {signatureSrc ? (
                  <div className="grid gap-1 sm:grid-cols-[12rem_1fr]">
                    <dt className="font-medium text-base-content/70">Signature</dt>
                    <dd>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={signatureSrc}
                        alt="Applicant signature"
                        className="h-[72px] w-[196px] border border-base-300 bg-base-100 object-contain"
                      />
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>

            <div className="rounded-box border border-base-300 bg-base-100 p-6">
              <h2 className="text-lg font-semibold">Status history</h2>
              <ol className="mt-4 max-h-64 space-y-3 overflow-y-auto text-sm">
                {log.map((entry) => (
                  <li key={entry.id}>
                    <div className="font-medium">{statusLabel(entry.toStatusCode)}</div>
                    <div className="text-base-content/70">
                      {entry.fromStatusCode ? `${statusLabel(entry.fromStatusCode)} → ` : ""}
                      {new Date(entry.createdAt).toLocaleString("en-NA")}
                    </div>
                    {entry.note ? <div className="mt-1">{entry.note}</div> : null}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <ApplicationDetailClient
            id={row.id}
            contactEmail={row.contactEmail}
            contactName={`${row.contactFirstName} ${row.contactLastName}`}
            statusCode={row.statusCode}
            hasMembership={!!row.membershipId}
            membership={membership}
            planCode={row.planCode}
            proposedAmount={row.proposedAmount ? String(row.proposedAmount) : null}
            planOptions={plansForApplicationType(membershipPlans, row.typeCode as "corporate" | "associate").map((p) => ({
              code: p.code,
              label: p.label,
              meta: p.meta,
            }))}
            activityKinds={catalog.activityKinds}
            recentNotes={activities.map((a) => ({
              typeCode: a.typeCode,
              body: a.body,
              createdAt: a.createdAt.toISOString(),
            }))}
          />
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Application details</h2>
          <dl className="mt-4 grid gap-3 text-sm">
            {answerRows(row.typeCode, answers).map((item) => (
              <Row key={item.label} label={item.label} value={item.value} />
            ))}
          </dl>
          <AdminApplicationExtras
            applicationId={row.id}
            typeCode={row.typeCode}
            answers={answers}
          />
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Documents</h2>
          {docs.length === 0 ? (
            <p className="mt-3 text-sm text-base-content/70">No documents attached.</p>
          ) : (
            <ul className="mt-4 space-y-2 text-sm">
              {docs.map((d) => (
                <li key={d.id}>
                  <a href={`/api/media/${d.mediaId}`} className="link link-primary">
                    {documentLabel(d.typeCode, row.typeCode)}
                  </a>
                </li>
              ))}
            </ul>
          )}
          <AdminApplicationExtras applicationId={row.id} typeCode={row.typeCode} answers={answers} docsOnly />
        </section>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[12rem_1fr]">
      <dt className="font-medium text-base-content/70">{label}</dt>
      <dd className="whitespace-pre-wrap">{value}</dd>
    </div>
  );
}
