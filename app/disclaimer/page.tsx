import type { Metadata } from "next";
import { Container, PageHero, Section, RenderedHtml } from "@/components/blocks";
import { getPolicy } from "@/lib/cms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Important information about the content on this website.",
};

export default async function DisclaimerPage() {
  const p = await getPolicy("disclaimer");
  return (
    <>
      <PageHero title={p?.title ?? "Disclaimer"} lead={p?.published || undefined} />
      <Section>
        <Container>
          <RenderedHtml html={p?.body ?? "<p>This disclaimer will be published soon.</p>"} />
        </Container>
      </Section>
    </>
  );
}
