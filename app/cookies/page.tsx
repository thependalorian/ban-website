import type { Metadata } from "next";
import { Container, PageHero, Section, RenderedHtml } from "@/components/blocks";
import { getPolicy } from "@/lib/cms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Cookie Notice",
  description: "How the Blockchain Association of Namibia uses cookies.",
};

export default async function CookiesPage() {
  const p = await getPolicy("cookies");
  return (
    <>
      <PageHero title={p?.title ?? "Cookie Notice"} lead={p?.published || undefined} />
      <Section>
        <Container>
          <RenderedHtml html={p?.body ?? "<p>This notice will be published soon.</p>"} />
        </Container>
      </Section>
    </>
  );
}
