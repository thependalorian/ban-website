import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/blocks";
import { getMember360 } from "@/lib/applications/member360";
import { documentLabel, statusLabel, typeLabel } from "@/lib/applications/display";
import { loadMembershipPlans, planLabel } from "@/lib/memberships/plans";
import { Member360Actions } from "@/components/features/admin/Member360Actions";
import { crmCopy } from "@/lib/copy/crm";

export const dynamic = "force-dynamic";

export default async function AdminMember360Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getMember360(id);
  if (!data) notFound();
  const plans = await loadMembershipPlans();
  const pending = data.memberships.find((m) => m.status === "pending") ?? null;
  const active = data.memberships.find((m) => m.status === "active");
  const linkedApp = data.applications.find((a) => a.membershipId === pending?.id) ?? data.applications[0] ?? null;

  return (
    <div>
      <PageHero title={data.profile.fullName} lead={`${data.profile.email} · member record`} />
      <div className="space-y-8 p-8">
        <Link href="/admin/members" className="btn btn-ghost btn-sm">
          Back to members
        </Link>

        {active && !pending ? (
          <div className="rounded-box border border-success/40 bg-success/10 p-4 text-sm">{crmCopy.whatsNextActive}</div>
        ) : null}

        <Member360Actions
          profile={{
            id: data.profile.id,
            fullName: data.profile.fullName,
            email: data.profile.email,
            orgName: data.profile.orgName,
            showInDirectory: data.profile.showInDirectory,
            role: data.profile.role,
          }}
          pendingMembership={
            pending
              ? {
                  id: pending.id,
                  planCode: pending.planCode,
                  amountNad: pending.amountNad,
                  seatCount: pending.seatCount,
                }
              : null
          }
          applicationId={linkedApp?.id ?? null}
        />

        <section className="grid gap-6 lg:grid-cols-2">
          <Card title="Party">
            {data.party ? (
              <dl className="grid gap-2 text-sm">
                <Row label="Kind" value={data.party.kindCode} />
                <Row label="Status" value={data.party.statusCode} />
                <Row label="Display name" value={data.party.displayName} />
                <Row label="Email" value={data.party.email ?? "—"} />
                <Row label="Phone" value={data.party.phone ?? "—"} />
                {data.relations.length > 0 ? (
                  <Row
                    label="Relationships"
                    value={data.relations.map((rel) => `${rel.relCode} → ${rel.toPartyId}`).join("; ")}
                  />
                ) : null}
              </dl>
            ) : (
              <p className="text-sm text-base-content/70">No party row is linked to this profile yet.</p>
            )}
          </Card>

          <Card title="Memberships">
            {data.memberships.length === 0 ? (
              <p className="text-sm text-base-content/70">No memberships.</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {data.memberships.map((row) => (
                  <li key={row.id}>
                    <div className="font-medium">
                      {planLabel(plans, row.planCode)} · {row.status}
                    </div>
                    <div className="text-base-content/70">
                      {row.reference} · NAD {row.amountNad} · {row.seatCount} seat
                      {row.seatCount === 1 ? "" : "s"}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </section>

        <Card title="Applications">
          {data.applications.length === 0 ? (
            <p className="text-sm text-base-content/70">No applications.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.applications.map((row) => (
                <li key={row.id}>
                  <Link href={`/admin/applications/${row.id}`} className="link link-primary">
                    {row.reference}
                  </Link>
                  <span className="text-base-content/70">
                    {" "}
                    · {typeLabel(row.typeCode)} · {statusLabel(row.statusCode)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card title="Payments">
            {data.payments.length === 0 ? (
              <p className="text-sm text-base-content/70">No payments.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {data.payments.map((row) => (
                  <li key={row.id}>
                    {row.status} · NAD {row.amountNad}
                    {row.gatewayRef ? ` · ${row.gatewayRef}` : ""}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Membership status history">
            {data.statusLogs.length === 0 ? (
              <p className="text-sm text-base-content/70">No membership status log yet.</p>
            ) : (
              <ol className="space-y-2 text-sm">
                {data.statusLogs.map((entry) => (
                  <li key={entry.id}>
                    <div className="font-medium">{entry.toStatusCode}</div>
                    <div className="text-base-content/70">{new Date(entry.createdAt).toLocaleString("en-NA")}</div>
                    {entry.note ? <div>{entry.note}</div> : null}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </section>

        <Card title="Documents">
          {data.documents.length === 0 && data.generatedDocuments.length === 0 ? (
            <p className="text-sm text-base-content/70">No documents stored.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {data.documents.map((row) => (
                <li key={row.id}>
                  <a href={`/api/media/${row.mediaId}`} className="link link-primary">
                    {documentLabel(row.typeCode)}
                  </a>
                </li>
              ))}
              {data.generatedDocuments.map((row) => (
                <li key={row.id}>
                  <a href={`/api/media/${row.mediaId}`} className="link link-primary">
                    {documentLabel(row.typeCode)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="CRM activity">
          {data.activities.length === 0 ? (
            <p className="text-sm text-base-content/70">No CRM notes.</p>
          ) : (
            <ul className="space-y-3 text-sm">
              {data.activities.map((row) => (
                <li key={row.id}>
                  <div className="font-medium capitalize">{row.typeCode.replaceAll("_", " ")}</div>
                  <p className="whitespace-pre-wrap">{row.body}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-box border border-base-300 bg-base-100 p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[10rem_1fr]">
      <dt className="font-medium text-base-content/70">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
