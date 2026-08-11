import type { Metadata } from "next";
import { Container, PageHero, Section, RenderedHtml } from "@/components/blocks";
import { getPolicy } from "@/lib/cms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms that govern your use of the Blockchain Association of Namibia website.",
};

export default async function TermsPage() {
  const p = await getPolicy("terms");
  return (
    <>
      <PageHero title={p?.title ?? "Terms of Use"} lead={p?.published || undefined} />
      <Section>
        <Container>
          <RenderedHtml html={p?.body ?? "<p>These terms will be published soon.</p>"} />
        </Container>
      </Section>
    </>
  );
}
