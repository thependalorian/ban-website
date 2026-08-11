import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/ArticleView";
import { resourceMeta } from "@/lib/content";
import { getResource } from "@/lib/cms";

export const dynamic = "force-dynamic";

const typeMap = { press: "press", publications: "publication", webinars: "webinar" } as const;
type Section = keyof typeof typeMap;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}): Promise<Metadata> {
  const { section, slug } = await params;
  if (!(section in typeMap)) return { title: "Resources" };
  const item = await getResource(typeMap[section as Section], slug);
  if (!item) return { title: "Resources" };
  return { title: item.title, description: item.summary };
}

export default async function ResourceArticlePage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { section, slug } = await params;
  const meta = resourceMeta[section];
  if (!meta || !(section in typeMap)) notFound();
  const item = await getResource(typeMap[section as Section], slug);
  if (!item) notFound();
  return (
    <ArticleView item={item} backHref={`/resources/${section}`} backLabel={`Back to ${meta.title}`} />
  );
}
