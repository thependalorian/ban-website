import Link from "next/link";
import Image from "next/image";
import { Container, Section, SectionHeading, FeatureBand, ClosingCTA, Eyebrow } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { StatsBand } from "@/components/ui/StatsBand";
import { PartnerWall } from "@/components/PartnerWall";
import { pillars, values } from "@/lib/content";
import { applicationCopy } from "@/lib/copy/applications";
import { heroImages } from "@/lib/heroImages";
import { CoverImage } from "@/components/CoverImage";
import { MembershipPathCards } from "@/components/features/applications/MembershipPathCards";
import { publishedPlans, loadMembershipPlans } from "@/lib/memberships/plans";

// True structural facts only; live membership counts join this band once they
// are meaningful. Never publish aspirational numbers.
const facts = [
  { value: "6", label: "Programme pillars, from education to incubation" },
  { value: "2", label: "Apply paths — Associate and Corporate membership" },
  { value: "14", label: "Regions of Namibia, one national community" },
  { value: "2023", label: "Virtual Assets Act, the anchor of our policy work" },
];

export default async function HomePage() {
  const plans = publishedPlans(await loadMembershipPlans());
  return (
    <>
      {/* Hero — asymmetric split (ACT-style entry, BAN Blue accent) */}
      <section className="relative overflow-hidden border-b border-base-200 text-white">
        <CoverImage src={heroImages.home} priority />
        <div className="absolute inset-0 bg-black/60" />
        <Container className="relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Eyebrow>
              <Icon name="cube" size={14} weight="bold" />
              National non-profit
            </Eyebrow>
            <h1 className="mt-6 text-4xl font-bold leading-[1.05] tracking-tight text-balance md:text-6xl">
              Building Namibia&rsquo;s blockchain future, responsibly.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
              A national non-profit uniting innovators, regulators, and educators to grow a trusted
              blockchain ecosystem across Namibia.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/apply" className="btn btn-primary">
                {applicationCopy.applyCta}
                <Icon name="arrow" size={18} weight="bold" />
              </Link>
              <Link href="/what-we-do" className="btn btn-ghost text-white">
                Explore what we do
              </Link>
            </div>
          </div>

          <Reveal className="relative">
            <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-box border border-base-300 bg-white shadow-sm">
              <Image
                src="/brand/logo-icon.jpeg"
                alt="Blockchain Association of Namibia"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-contain p-8"
              />
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Mission strip */}
      <Section tint size="sm">
        <Container>
          <Reveal>
            <p className="max-w-4xl text-xl font-semibold leading-relaxed tracking-tight text-balance md:text-2xl">
              We believe blockchain can change how Namibians access financial services, verify
              ownership, and build digital infrastructure. Our role is to make that change inclusive,
              well-regulated, and led by Namibian talent.
            </p>
          </Reveal>
        </Container>
      </Section>

      {/* Facts band — honest structural figures, ACT-style impact strip */}
      <StatsBand items={facts} tint={false} />

      {/* What we do — 2-column grid of six pillars */}
      <Section>
        <Container>
          <Reveal>
            <SectionHeading
              title="What we do"
              lead="Six areas of work, one goal: a thriving, well-governed blockchain ecosystem in Namibia."
            />
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {pillars.map((p, i) => (
              <Reveal key={p.title} delay={i * 0.05}>
                <div className="group h-full rounded-box border border-base-300 bg-base-100 p-6 transition-colors hover:border-primary/40">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={p.icon} size={22} weight="duotone" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/70">{p.summary}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/what-we-do" className="btn btn-ghost btn-sm">
              See how each area works
              <Icon name="arrow" size={16} weight="bold" />
            </Link>
          </div>
        </Container>
      </Section>

      {/* Membership — published plans from admin catalog */}
      <Section tint>
        <Container>
          <Reveal>
            <SectionHeading title={applicationCopy.marketingTitle} lead={applicationCopy.marketingLead} />
          </Reveal>
          <div className="mt-12">
            <MembershipPathCards plans={plans} />
          </div>
        </Container>
      </Section>

      {/* Values — five-across */}
      <Section>
        <Container>
          <Reveal>
            <SectionHeading title="What we stand for" />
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
      </Section>

      <FeatureBand
        title="The Namibia Blockchain Summit"
        lead="Our flagship annual gathering brings local and international stakeholders together to showcase Namibian innovation and shape what comes next."
        backgroundImage={heroImages.default}
      >
        <Link href="/events" className="btn btn-primary">
          About the Summit
        </Link>
        <Link
          href="/events"
          className="btn btn-outline border-neutral-content/30 text-neutral-content hover:bg-neutral-content hover:text-neutral"
        >
          All events
        </Link>
      </FeatureBand>

      {/* Partner logo wall — renders only when real partners exist in the DB */}
      <PartnerWall title="Partners and supporters" />

      <ClosingCTA
        title="There is a place for you in Namibia&rsquo;s blockchain community"
        lead="Whether you build, teach, invest, or regulate, join us in building the future of Namibia&rsquo;s digital economy."
      >
        <Link href="/apply" className="btn btn-primary">
          {applicationCopy.applyCta}
        </Link>
        <Link href="/membership#partners" className="btn btn-ghost">
          Partner With Us
        </Link>
      </ClosingCTA>
    </>
  );
}