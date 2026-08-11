import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { PageHero } from "@/components/blocks";
import { OrgSettingsForm } from "@/components/OrgSettingsForm";
import { AccountForm } from "@/components/AccountForm";
import { Icon } from "@/components/Icon";
import { db } from "@/lib/db";
import { content } from "@/db/schema";
import { getSiteSettings } from "@/lib/siteSettings";
import { loadAccount } from "@/lib/account";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-base-200 py-3 last:border-0">
      <span className="text-sm font-medium text-base-content/70">{label}</span>
      <span className="text-sm">{value}</span>
    </div>
  );
}

export default async function AdminSettingsPage() {
  const [settings, policies, account] = await Promise.all([
    getSiteSettings(),
    db.select({ id: content.id, slug: content.slug, title: content.title }).from(content).where(eq(content.type, "policy")).orderBy(asc(content.slug)),
    loadAccount(),
  ]);
  const blob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const db_ok = Boolean(process.env.DATABASE_URL);
  const adumoLive = Boolean(process.env.ADUMO_MERCHANT_ID);

  return (
    <div>
      <PageHero title="Settings" lead="Organisation details, legal policies, integrations, and your account." />
      <div className="grid gap-8 p-8">
        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Organisation</h2>
          <p className="mt-1 text-sm text-base-content/60">These appear across the public site (footer, contact).</p>
          <div className="mt-4">
            <OrgSettingsForm initial={settings} />
          </div>
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Legal &amp; policies</h2>
          <p className="mt-1 text-sm text-base-content/60">Edit the content shown on the public policy pages.</p>
          <ul className="mt-4 divide-y divide-base-200">
            {policies.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-3">
                <span className="text-sm font-medium">{p.title}</span>
                <div className="flex items-center gap-2">
                  <Link href={`/${p.slug}`} className="btn btn-ghost btn-xs" target="_blank">
                    View
                  </Link>
                  <Link href={`/admin/content/${p.id}/edit`} className="btn btn-outline btn-xs">
                    Edit <Icon name="arrow" size={12} weight="bold" />
                  </Link>
                </div>
              </li>
            ))}
            {policies.length === 0 && <li className="py-3 text-sm text-base-content/60">No policy documents found.</li>}
          </ul>
        </section>

        <section className="rounded-box border border-base-300 bg-base-100 p-6">
          <h2 className="text-lg font-semibold">Integrations</h2>
          <div className="mt-3">
            <Row label="Database (Neon)" value={db_ok ? "Connected" : "Not configured"} />
            <Row label="Media storage (Vercel Blob)" value={blob ? "Connected" : "Not connected"} />
            <Row label="Payment gateway (Adumo)" value={adumoLive ? "Live credentials" : "Test mode (sandbox)"} />
          </div>
        </section>

        {account && (
          <section>
            <h2 className="mb-4 text-lg font-semibold">My account</h2>
            <AccountForm initial={account} />
          </section>
        )}
      </div>
    </div>
  );
}
