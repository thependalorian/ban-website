import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHero, Section } from "@/components/blocks";
import { ResourceList } from "@/components/ResourceList";
import { resourceMeta } from "@/lib/content";
import { resourceHeroImage } from "@/lib/heroImages";
import { listResources } from "@/lib/cms";

export const dynamic = "force-dynamic";

const typeMap = { press: "press", publications: "publication", webinars: "webinar" } as const;
type Section = keyof typeof typeMap;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const meta = resourceMeta[section];
  if (!meta) return { title: "Resources" };
  return { title: meta.title, description: meta.description };
}

export default async function ResourceSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const meta = resourceMeta[section];
  if (!meta || !(section in typeMap)) notFound();
  const items = await listResources(typeMap[section as Section]);
  return (
    <>
      <PageHero title={meta.title} lead={meta.description} backgroundImage={resourceHeroImage[section]} />
      <Section>
        <Container>
          <ResourceList items={items} />
        </Container>
      </Section>
    </>
  );
}
