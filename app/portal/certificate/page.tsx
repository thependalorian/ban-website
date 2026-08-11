import { PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { loadMembership } from "@/lib/account";
import Link from "next/link";

export const dynamic = 'force-dynamic';

export default async function PortalCertificatePage() {
  const membership = await loadMembership();
  const isMember = membership?.status === 'active';

  return (
    <div>
      <PageHero
        title="Membership Certificate"
        lead="Download your official BAN membership certificate."
      />
      <div className="p-8">
        <div className="mx-auto max-w-2xl rounded-box border border-base-300 bg-base-100 p-8 text-center">
          <Icon name="seal-check" size={48} className="text-success mx-auto mb-4" />
          <h3 className="text-lg font-semibold">Your Certificate is Ready</h3>
          <p className="mt-2 text-base-content/70">
            As a valued member of the Blockchain Association of Namibia, you can download your official certificate here.
          </p>
          
          {isMember ? (
            <Link href="/api/portal/certificate" className="btn btn-primary mt-8" target="_blank">
              Download PDF <Icon name="download" size={16} />
            </Link>
          ) : (
            <>
              <button type="button" className="btn btn-primary mt-8" disabled>
                Download PDF <Icon name="download" size={16} />
              </button>
              <p className="mt-3 text-sm text-base-content/70">
                Your certificate becomes available once your membership is active.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
