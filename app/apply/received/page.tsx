import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { applicationCopy } from "@/lib/copy/applications";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Application received",
};

export default async function ApplicationReceivedPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <>
      <PageHero title={applicationCopy.receivedTitle} lead={applicationCopy.receivedLead} />
      <Section>
        <Container>
          <div className="mx-auto max-w-lg text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
              <Icon name="check" size={30} weight="bold" />
            </div>
            {ref ? (
              <p className="mt-6 text-sm text-base-content/70">
                Your reference is <span className="font-mono font-medium text-base-content">{ref}</span>. Keep this for
                your records.
              </p>
            ) : null}
            <p className="mt-4 text-sm leading-relaxed text-base-content/70">
              Questions? Email{" "}
              <a href={`mailto:${site.email}`} className="link link-primary">
                {site.email}
              </a>
              .
            </p>
            <Link href="/" className="btn btn-primary mt-8">
              Return home
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
