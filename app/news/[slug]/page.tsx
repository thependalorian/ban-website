import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/ArticleView";
import { getResource } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getResource("news", slug);
  if (!article) return { title: "News" };
  return { title: article.title, description: article.summary };
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getResource("news", slug);
  if (!article) notFound();
  return <ArticleView item={article} backHref="/news" backLabel="Back to all news" />;
}
