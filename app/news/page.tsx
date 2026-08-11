import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section, SectionHeading } from "@/components/blocks";
import { ResourceList } from "@/components/ResourceList";
import { Icon } from "@/components/Icon";
import { listResources } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News",
  description:
    "News, press releases, publications, and webinars from the Blockchain Association of Namibia.",
};

const otherSections = [
  { type: "press", href: "/resources/press", title: "Press Releases" },
  { type: "publication", href: "/resources/publications", title: "Publications" },
  { type: "webinar", href: "/resources/webinars", title: "Webinars" },
] as const;

export default async function NewsPage() {
  const [news, ...others] = await Promise.all([
    listResources("news"),
    ...otherSections.map((s) => listResources(s.type)),
  ]);

  return (
    <>
      <PageHero
        title="News and updates"
        lead="Announcements, policy commentary, press releases, publications, and webinars from across Namibia's blockchain ecosystem. Educational only, and never financial advice."
      />
      <Section>
        <Container>
          <ResourceList items={news} emptyLabel="Our first articles are on the way." />
        </Container>
      </Section>

      {otherSections.map((section, i) => {
        const items = others[i].slice(0, 3);
        return (
          <Section key={section.type} tint={i % 2 === 0}>
            <Container>
              <div className="flex items-end justify-between gap-4">
                <SectionHeading title={section.title} />
                <Link
                  href={section.href}
                  className="hidden shrink-0 items-center gap-1.5 text-sm font-medium text-primary hover:underline sm:inline-flex"
                >
                  See all
                  <Icon name="arrow" size={16} weight="bold" />
                </Link>
              </div>
              <div className="mt-8">
                <ResourceList items={items} emptyLabel={`${section.title} will be published here soon.`} />
              </div>
              <Link
                href={section.href}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline sm:hidden"
              >
                See all {section.title.toLowerCase()}
                <Icon name="arrow" size={16} weight="bold" />
              </Link>
            </Container>
          </Section>
        );
      })}
    </>
  );
}
