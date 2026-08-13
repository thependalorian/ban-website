import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section, SectionHeading, FeatureBand } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { heroImages } from "@/lib/heroImages";
import { listPastEvents, listUpcomingEvents } from "@/lib/cms";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Events",
  description:
    "The annual Blockchain Summit, meetups, hackathons, and networking events building Namibia's blockchain community.",
};

const summitTracks = [
  {
    icon: "scales",
    title: "Policy and regulation",
    body: "Namibia's regulatory journey, the Virtual Assets Act in practice, and what responsible innovation requires from all sides.",
  },
  {
    icon: "lightbulb",
    title: "Innovation and startups",
    body: "Namibian builders demo real projects, from digital infrastructure to financial inclusion, with feedback from investors and peers.",
  },
  {
    icon: "graduation",
    title: "Education and skills",
    body: "Hands-on workshops and talent sessions connecting students and career-switchers with the skills the ecosystem needs.",
  },
];

function EventList({
  items,
  empty,
}: {
  items: Awaited<ReturnType<typeof listUpcomingEvents>>;
  empty: string;
}) {
  if (items.length === 0) {
    return (
      <div className="rounded-box border border-dashed border-base-300 bg-base-100 p-10 text-center">
        <p className="text-base-content/70">{empty}</p>
      </div>
    );
  }
  return (
    <div className="mt-10 grid gap-5">
      {items.map((e, i) => (
        <Reveal key={e.slug} delay={i * 0.05}>
          <Link
            href={e.href}
            className="group grid gap-4 rounded-box border border-base-300 bg-base-100 p-6 transition-colors hover:border-primary/40 md:grid-cols-[1fr_auto] md:items-center"
          >
            <div>
              <span className="label-mono text-primary">{e.kind}</span>
              <h3 className="mt-2 text-xl font-semibold tracking-tight">{e.title}</h3>
              {e.summary ? (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-base-content/70">{e.summary}</p>
              ) : null}
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-base-content/60">
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="calendar" size={16} /> {e.when}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="pin" size={16} /> {e.where}
                </span>
              </div>
            </div>
            <span className="btn btn-ghost btn-sm justify-self-start md:justify-self-end">
              Details
              <Icon name="arrowUpRight" size={16} weight="bold" />
            </span>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

export default async function EventsPage() {
  const [upcoming, past] = await Promise.all([listUpcomingEvents(), listPastEvents()]);
  return (
    <>
      <PageHero
        title="Where the ecosystem comes together"
        lead="We host a flagship annual summit alongside regular meetups, hackathons, and networking events designed to strengthen Namibia's blockchain community and showcase local innovation."
        backgroundImage={heroImages.event}
      >
        <Link href="/contact" className="btn btn-primary">
          Register your interest
        </Link>
      </PageHero>

      <Section>
        <Container>
          <Reveal>
            <SectionHeading
              title="Namibia Blockchain Summit"
              lead="Our flagship annual gathering: policy debated, projects demonstrated, and partnerships formed, all in one room. Dates and venue for the next edition will be announced here."
            />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {summitTracks.map((t, i) => (
              <Reveal key={t.title} delay={i * 0.05}>
                <div className="h-full rounded-box border border-base-300 bg-base-100 p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={t.icon} size={22} weight="duotone" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/70">{t.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-8 text-sm text-base-content/70">
            Speakers and the full programme are published ahead of each edition. Educational content only; nothing
            at the summit constitutes financial advice.
          </p>
        </Container>
      </Section>

      <FeatureBand
        title="Put your brand at the centre of Namibia's blockchain conversation"
        lead="Sponsorship packages support the summit, the scholarship fund, and year-round ecosystem programmes."
      >
        <Link href="/contact" className="btn btn-primary">
          Sponsor the Summit
        </Link>
        <Link
          href="/membership#partners"
          className="btn btn-outline border-neutral-content/30 text-neutral-content hover:bg-neutral-content hover:text-neutral"
        >
          Partnership options
        </Link>
      </FeatureBand>

      <Section tint>
        <Container>
          <Reveal>
            <SectionHeading title="Upcoming" />
          </Reveal>
          <EventList items={upcoming} empty="New events will be announced here soon." />
        </Container>
      </Section>

      <Section size="sm">
        <Container>
          <Reveal>
            <SectionHeading title="Past events" />
          </Reveal>
          {past.length === 0 ? (
            <div className="mt-8 rounded-box border border-dashed border-base-300 bg-base-200/40 p-10 text-center">
              <p className="text-base-content/70">
                As we host events, recaps, photos, and talks will be published here.
              </p>
              <Link href="/contact" className="btn btn-outline btn-sm mt-5">
                Host or sponsor an event
              </Link>
            </div>
          ) : (
            <EventList items={past} empty="" />
          )}
        </Container>
      </Section>
    </>
  );
}
