import Link from "next/link";
import { Reveal } from "./Reveal";
import { Icon } from "./Icon";
import { resourceHref, type Resource } from "@/lib/content";

// Shared list used by News, Press, Publications, and Webinars.
export function ResourceList({ items, emptyLabel }: { items: Resource[]; emptyLabel?: string }) {
  if (items.length === 0) {
    return (
      <div className="rounded-box border border-dashed border-base-300 bg-base-200/40 p-10 text-center">
        <p className="text-base-content/70">{emptyLabel ?? "Content will be published here soon."}</p>
      </div>
    );
  }
  return (
    <div className="grid gap-5">
      {items.map((item, i) => (
        <Reveal key={item.slug} delay={i * 0.05}>
          <Link
            href={resourceHref(item)}
            className="group block rounded-box border border-base-300 bg-base-100 p-6 transition-colors hover:border-primary/40"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-base-content/70">
              <span>{item.author}</span>
              <span aria-hidden>·</span>
              <span>{item.published}</span>
            </div>
            <h3 className="mt-2 text-xl font-semibold tracking-tight group-hover:text-primary">
              {item.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/70">{item.summary}</p>
            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
              Read more
              <Icon name="arrow" size={16} weight="bold" />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
