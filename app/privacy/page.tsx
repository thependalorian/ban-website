import type { Metadata } from "next";
import { Container, PageHero, Section, RenderedHtml } from "@/components/blocks";
import { getPolicy } from "@/lib/cms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How the Blockchain Association of Namibia collects and handles personal information.",
};

export default async function PrivacyPage() {
  const p = await getPolicy("privacy");
  return (
    <>
      <PageHero title={p?.title ?? "Privacy Policy"} lead={p?.published || undefined} />
      <Section>
        <Container>
          <RenderedHtml html={p?.body ?? "<p>This policy will be published soon.</p>"} />
        </Container>
      </Section>
    </>
  );
}
