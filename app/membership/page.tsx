import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section, SectionHeading, ClosingCTA } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { Faq } from "@/components/ui/Faq";
import { PartnerWall } from "@/components/PartnerWall";
import { applicationCopy } from "@/lib/copy/applications";
import { MembershipPathCards } from "@/components/features/applications/MembershipPathCards";
import { publishedPlans, loadMembershipPlans } from "@/lib/memberships/plans";

export const metadata: Metadata = {
  title: "Membership",
  description:
    "Apply for Associate or Corporate membership of the Blockchain Association of Namibia. Applications are reviewed before fees are due.",
};

const groups = [
  { icon: "graduation", title: "Students", body: "Learners and recent graduates building their first skills in blockchain." },
  { icon: "users", title: "Individuals", body: "Developers, entrepreneurs, and professionals working with the technology." },
  { icon: "handshake", title: "Corporates", body: "Companies, institutions, and agencies investing in blockchain in Namibia." },
];

const partnerReasons = [
  {
    icon: "users",
    title: "Reach the talent pipeline",
    body: "Connect with a vetted network of blockchain talent, incubated startups, and a growing community of professionals and students.",
  },
  {
    icon: "scales",
    title: "Shape the conversation",
    body: "Contribute to policy engagement and regulatory discussions as a recognised voice in Namibia&rsquo;s digital economy.",
  },
  {
    icon: "calendar",
    title: "Visibility at our events",
    body: "Brand presence and thought-leadership opportunities at the annual Summit, workshops, and across our channels.",
  },
  {
    icon: "globe",
    title: "International collaboration",
    body: "Priority access to collaboration opportunities with international blockchain associations and organisations.",
  },
];

const faqs = [
  {
    q: "How is my membership paid?",
    a: "First submit an Associate or Corporate application. After BAN approves it, the membership fee is payable in Namibian Dollars through a licensed local payment provider. You receive a receipt and a digital membership certificate once that payment is confirmed.",
  },
  {
    q: "Is this an investment or a virtual asset purchase?",
    a: "No. Membership is a subscription to a non-profit association. It does not involve buying, selling, trading, or holding any virtual asset, and it is not an investment product.",
  },
  {
    q: "Can my company enrol multiple people?",
    a: "Yes. Corporate membership includes multiple staff seats for training programmes and events under a single membership.",
  },
  {
    q: "Can I change my membership plan later?",
    a: "Yes. Speak to our team if your involvement changes — BAN can assign a different membership plan.",
  },
  {
    q: "Is there support for students who cannot pay?",
    a: "Yes. A limited number of scholarships cover student membership, mentorship, and event access. Register your interest through the contact form.",
  },
];

export default async function MembershipPage() {
  const plans = publishedPlans(await loadMembershipPlans());

  return (
    <>
      <PageHero
        title="Join the community shaping blockchain in Namibia"
        lead="Apply as an Associate or Corporate member. BAN reviews every application before fees are due. Join a national community building the future of the digital economy."
      >
        <Link href="/portal/directory" className="btn btn-ghost text-white">
          Browse the member directory
        </Link>
      </PageHero>

      <Section>
        <Container>
          <div id="scholarship">
            <MembershipPathCards plans={plans} detailed />
          </div>
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-base-content/70">
            A limited number of scholarships cover student membership for those who cannot otherwise
            pay &mdash;
            <Link href="/contact" className="ml-1 font-medium text-primary hover:underline">
              register your interest
            </Link>
            .
          </p>
        </Container>
      </Section>

      {/* Who joins */}
      <Section tint>
        <Container>
          <Reveal>
            <SectionHeading title="Who our members are" />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {groups.map((g, i) => (
              <Reveal key={g.title} delay={i * 0.05}>
                <div className="h-full rounded-box border border-base-300 bg-base-100 p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={g.icon} size={22} weight="duotone" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{g.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/70">{g.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-base-content/70">
            Members who opt in from their portal settings appear in the member directory, visible to
            fellow members inside the portal.
          </p>
        </Container>
      </Section>

      {/* Corporate partnership */}
      <Section id="partners">
        <Container>
          <Reveal>
            <SectionHeading
              title="Corporate membership and partnership"
              lead="We work with companies, institutions, and organisations who want to support blockchain education, sound policy, and Namibian innovation."
            />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {partnerReasons.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.05}>
                <div className="flex h-full gap-4 rounded-box border border-base-300 bg-base-100 p-6">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={r.icon} size={22} weight="duotone" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{r.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-base-content/70">{r.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/contact" className="btn btn-primary">
              Start a partnership
            </Link>
          </div>
        </Container>
      </Section>

      <PartnerWall />

      <Section tint>
        <Container>
          <Reveal>
            <SectionHeading title="Membership questions" />
          </Reveal>
          <div className="mt-10">
            <Faq items={faqs} />
          </div>
        </Container>
      </Section>

      <ClosingCTA
        title="Ready to join?"
        lead="Submit an application for review. Fees are payable after BAN approves your membership."
      >
        <Link href="/apply" className="btn btn-primary">
          {applicationCopy.applyCta}
        </Link>
        <Link href="/contact" className="btn btn-ghost">
          Ask us a question
        </Link>
      </ClosingCTA>
    </>
  );
}
