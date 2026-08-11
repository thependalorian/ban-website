import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section, ClosingCTA } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { pillars } from "@/lib/content";

export const metadata: Metadata = {
  title: "What We Do",
  description:
    "Education, skills, policy, incubation, events, and international collaboration: the six areas of work that build Namibia's blockchain ecosystem.",
};

export default function WhatWeDoPage() {
  return (
    <>
      <PageHero
        title="Six areas of work, one ecosystem"
        lead="From classrooms to cabinet rooms, our work spans the full path from blockchain literacy to a supportive environment for Namibian innovators."
      >
        <div className="flex flex-wrap gap-2">
          {pillars.map((p) => (
            <a
              key={p.slug}
              href={`#${p.slug}`}
              className="rounded-full border border-white/25 px-3 py-1.5 text-sm text-white/85 transition-colors hover:bg-white/10"
            >
              {p.title}
            </a>
          ))}
        </div>
      </PageHero>

      <Section>
        <Container>
          <div className="divide-y divide-base-200">
            {pillars.map((p) => (
              <Reveal key={p.slug}>
                <article id={p.slug} className="grid scroll-mt-24 gap-8 py-14 lg:grid-cols-[1fr_1fr]">
                  <div>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon name={p.icon} size={24} weight="duotone" />
                    </div>
                    <h2 className="mt-5 text-2xl font-semibold tracking-tight">{p.title}</h2>
                    <p className="mt-3 max-w-xl text-base leading-relaxed text-base-content/80">
                      {p.body}
                    </p>
                  </div>
                  <div className="rounded-box border border-base-300 bg-base-200/40 p-7">
                    <h3 className="text-sm font-semibold uppercase tracking-wide text-primary">
                      What we offer
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {p.offer.map((o) => (
                        <li key={o} className="flex gap-2.5 text-sm text-base-content/80">
                          <Icon name="check" size={18} weight="bold" className="mt-0.5 shrink-0 text-primary" />
                          <span>{o}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <ClosingCTA title="Want to be part of this work?">
        <Link href="/apply" className="btn btn-primary">
          Apply for membership
        </Link>
        <Link href="/membership#partners" className="btn btn-ghost">
          Partner With Us
        </Link>
      </ClosingCTA>
    </>
  );
}
