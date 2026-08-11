import type { Metadata } from "next";
import { Container, PageHero, SectionHeading } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { values } from "@/lib/content";
import { LeadershipTeam } from "@/components/LeadershipTeam";

export const metadata: Metadata = {
  title: "About",
  description:
    "The Blockchain Association of Namibia is a national non-profit advancing responsible blockchain adoption across Namibia.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="The national voice for blockchain in Namibia"
        lead="We bring together innovators, developers, entrepreneurs, regulators, academics, and industry leaders to build a thriving blockchain ecosystem that serves Namibia&rsquo;s economic and social development."
      />

      <section>
        <Container className="py-20 md:py-28">
          <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr]">
            <Reveal>
              <SectionHeading title="Who we are" />
            </Reveal>
            <Reveal delay={0.05}>
              <div className="space-y-5 text-base leading-relaxed text-base-content/80">
                <p>
                  The Blockchain Association of Namibia is a national, non-profit organisation
                  dedicated to advancing the adoption, understanding, and responsible growth of
                  blockchain technology across Namibia.
                </p>
                <p>
                  We believe blockchain technology has the power to transform how Namibians access
                  financial services, verify identity and ownership, trade across borders, and build
                  resilient digital infrastructure. Our role is to ensure that this transformation is
                  inclusive, well-regulated, and led by Namibian talent.
                </p>
                <p>
                  As the national voice for blockchain in Namibia, we work at the intersection of
                  education, policy, entrepreneurship, and international collaboration, creating the
                  conditions for innovation to flourish safely and sustainably within our borders.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Vision + Mission */}
      <section className="border-y border-base-200 bg-base-200/40">
        <Container className="py-20 md:py-24">
          <div className="grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-box border border-base-300 bg-base-100 p-8">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">Our vision</h2>
                <p className="mt-4 text-xl font-medium leading-relaxed tracking-tight text-balance">
                  To position Namibia as a leading blockchain innovation hub in Africa, where
                  technology, policy, and talent converge to drive inclusive economic growth.
                </p>
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <div className="h-full rounded-box border border-base-300 bg-base-100 p-8">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-primary">Our mission</h2>
                <p className="mt-4 text-lg leading-relaxed text-base-content/80">
                  To promote blockchain education, foster skills development and talent acquisition,
                  shape sound policy in partnership with government, and build a supportive ecosystem,
                  including a startup incubation hub, that empowers Namibian innovators to develop,
                  fund, and scale blockchain-based solutions.
                </p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section>
        <Container className="py-20 md:py-28">
          <Reveal>
            <SectionHeading title="Our core values" />
          </Reveal>
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.05}>
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-base-200 text-primary">
                    <Icon name={v.icon} size={20} weight="duotone" />
                  </div>
                  <h3 className="mt-4 font-semibold tracking-tight">{v.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-base-content/65">{v.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Leadership */}
      <section className="border-t border-base-200 bg-base-200/40">
        <Container className="py-20 md:py-24">
          <Reveal>
            <SectionHeading
              title="Leadership and governance"
              lead="Our board and executive team bring together experience across technology, finance, law, and public policy."
            />
          </Reveal>
          <div className="mt-12">
            <LeadershipTeam />
          </div>
        </Container>
      </section>
    </>
  );
}
