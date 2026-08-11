import Link from "next/link";
import { Container, PageHero, Section, RenderedHtml } from "./blocks";
import { Icon } from "./Icon";
import type { Resource } from "@/lib/content";

// Shared single-resource view for News, Press, Publications, Webinars.
export function ArticleView({ item, backHref, backLabel }: { item: Resource; backHref: string; backLabel: string }) {
  return (
    <>
      <PageHero title={item.title} backgroundImage={item.coverUrl ?? undefined}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/80">
          <span>{item.author}</span>
          <span aria-hidden>·</span>
          <span>{item.published}</span>
        </div>
      </PageHero>
      <Section>
        <Container>
          <RenderedHtml html={item.body} />
          <div className="mt-10 max-w-2xl border-t border-base-200 pt-6">
            <Link href={backHref} className="btn btn-ghost btn-sm">
              <Icon name="arrow" size={16} weight="bold" className="rotate-180" />
              {backLabel}
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
