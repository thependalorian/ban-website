import Link from "next/link";
import { Container, PageHero } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { loadMembership } from "@/lib/account";

export const dynamic = "force-dynamic";

// Adumo redirects the payer here after checkout. Activation is handled securely,
// server-side, by the Adumo webhook (/api/webhooks/adumo), which verifies the
// signed response token. This page never touches the token or the JWT secret;
// it simply reflects the membership status recorded in the database.
export default async function PaymentSuccessPage() {
  const membership = await loadMembership();
  const isActive = membership?.status === "active";

  return (
    <>
      <PageHero
        title={isActive ? "Payment Successful" : "Payment Received"}
        lead={
          isActive
            ? "Thank you. Your membership is now active."
            : "Thank you. We are confirming your payment with the gateway, this usually takes a moment."
        }
      />
      <Container className="py-12">
        <div className="mx-auto max-w-xl rounded-box border border-base-300 bg-base-100 p-8 text-center">
          <Icon
            name={isActive ? "seal-check" : "check"}
            size={48}
            className={`mx-auto mb-4 ${isActive ? "text-success" : "text-primary"}`}
          />
          {isActive ? (
            <>
              <h2 className="text-lg font-semibold tracking-tight">Welcome to BAN</h2>
              <p className="mt-2 text-base-content/70">
                Your membership benefits, certificate, and the member portal are ready.
              </p>
              <Link href="/portal/dashboard" className="btn btn-primary mt-8 rounded-full">
                Go to your dashboard
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-lg font-semibold tracking-tight">Almost there</h2>
              <p className="mt-2 text-base-content/70">
                Once the gateway confirms your payment your membership activates automatically.
                You can check your status any time from your dashboard.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/portal/dashboard" className="btn btn-primary rounded-full">
                  View your dashboard
                </Link>
                <a href="mailto:info@banamibia.org" className="btn btn-ghost rounded-full">
                  Contact support
                </a>
              </div>
            </>
          )}
        </div>
      </Container>
    </>
  );
}
