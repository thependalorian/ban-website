import type { ReactNode } from "react";
import { Reveal } from "./Reveal";
import { heroImages } from "@/lib/heroImages";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-7xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

/** Standard vertical section — use on every marketing page for consistent rhythm. */
export function Section({
  children,
  className = "",
  tint = false,
  size = "default",
  id,
}: {
  children: ReactNode;
  className?: string;
  tint?: boolean;
  size?: "default" | "sm";
  id?: string;
}) {
  const padding = size === "sm" ? "ban-section-sm" : "ban-section";
  const surface = tint ? "border-y border-base-200 bg-base-200/40" : "";
  return (
    <section id={id} className={`scroll-mt-24 ${padding} ${surface} ${className}`.trim()}>
      {children}
    </section>
  );
}

/** Optional eyebrow above hero headlines — use at most once per page. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <span className="ban-eyebrow">{children}</span>;
}

// Vertical-stacked section heading (no split-header pattern). Eyebrow optional and rationed.
export function SectionHeading({
  title,
  lead,
  align = "left",
}: {
  title: string;
  lead?: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">{title}</h2>
      {lead && <p className="mt-4 text-lg leading-relaxed text-base-content/70">{lead}</p>}
    </div>
  );
}

// Standard top-of-page banner for interior pages.
export function PageHero({
  title,
  lead,
  children,
  backgroundImage,
}: {
  title: string;
  lead?: string;
  children?: ReactNode;
  /** Optional remote image URL rendered under a strong dark brand scrim (forces light text). */
  backgroundImage?: string;
}) {
  // Every hero has a suitable background image; brand default when none is passed.
  const bg = backgroundImage ?? heroImages.default;
  return (
    <section
      className="relative overflow-hidden border-b border-base-200 text-neutral-content"
      style={{
        backgroundImage: `url(${bg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(90deg, color-mix(in oklab, #0c0d15 90%, transparent) 0%, color-mix(in oklab, #0c0d15 76%, transparent) 55%, color-mix(in oklab, var(--color-primary) 45%, transparent) 100%)",
        }}
      />
      <Container className="relative z-10 py-16 md:py-24">
        <Reveal>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance text-white md:text-5xl">
            {title}
          </h1>
          {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">{lead}</p>}
          {children && <div className="mt-8">{children}</div>}
        </Reveal>
      </Container>
    </section>
  );
}

/** Full-width neutral band for a flagship story (ACT-style feature strip; BAN Blue CTAs). */
export function FeatureBand({
  title,
  lead,
  children,
  backgroundImage,
}: {
  title: string;
  lead?: string;
  children?: ReactNode;
  /** Optional remote image URL rendered under a strong dark brand scrim. */
  backgroundImage?: string;
}) {
  return (
    <section
      className="relative overflow-hidden bg-neutral text-neutral-content"
      style={
        backgroundImage
          ? {
              backgroundImage: `url(${backgroundImage})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }
          : undefined
      }
    >
      {backgroundImage && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-neutral/85"
          style={{
            backgroundImage:
              "linear-gradient(90deg, color-mix(in oklab, var(--color-neutral) 92%, transparent) 0%, color-mix(in oklab, var(--color-neutral) 80%, transparent) 55%, color-mix(in oklab, var(--color-primary) 45%, transparent) 100%)",
          }}
        />
      )}
      <Container className={`ban-section-sm ${backgroundImage ? "relative z-10" : ""}`}>
        <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">{title}</h2>
            {lead && (
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-neutral-content/75">{lead}</p>
            )}
          </div>
          {children && <div className="flex flex-wrap gap-3 lg:justify-end">{children}</div>}
        </div>
      </Container>
    </section>
  );
}

/** Standard closing conversion band — every marketing page should end with this or FeatureBand. */
export function ClosingCTA({
  title,
  lead,
  children,
}: {
  title: string;
  lead?: string;
  children: ReactNode;
}) {
  return (
    <Section size="sm">
      <Container className="text-center">
        <Reveal>
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-balance md:text-4xl">
            {title}
          </h2>
          {lead && (
            <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-base-content/70">{lead}</p>
          )}
          <div className="mt-8 flex flex-wrap justify-center gap-3">{children}</div>
        </Reveal>
      </Container>
    </Section>
  );
}

// Renders trusted HTML (WYSIWYG output, policy bodies) with typographic styling.
export function RenderedHtml({ html }: { html: string }) {
  return (
    <div
      className="prose prose-zinc max-w-2xl prose-headings:font-semibold prose-a:text-primary"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
