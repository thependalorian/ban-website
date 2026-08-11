import type { Metadata } from "next";
import { Container, PageHero, Section, SectionHeading } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";
import { ContactForm } from "@/components/ContactForm";
import { Faq } from "@/components/ui/Faq";
import { site } from "@/lib/site";

const faqs = [
  {
    q: "How quickly will I hear back?",
    a: "We aim to respond to every enquiry within a few working days. Membership and partnership enquiries are prioritised.",
  },
  {
    q: "I want to speak at an event or the Summit. Who do I contact?",
    a: "Use the form and select Blockchain Summit as your interest, with a short note about your topic. Our events team will follow up.",
  },
  {
    q: "Does BAN give investment or trading advice?",
    a: "No. We are a non-profit association focused on education, policy, and ecosystem building. Nothing we publish or discuss is financial advice, and we do not endorse any virtual asset product.",
  },
  {
    q: "How do media enquiries work?",
    a: "Journalists and researchers are welcome to reach out through the form or by email. We can connect you with the right voice on policy, education, or the local ecosystem.",
  },
];

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the Blockchain Association of Namibia.",
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Get in touch"
        lead="Whether you want to join, partner, speak at an event, or simply learn more, we would love to hear from you."
      />

      <section>
        <Container className="py-20 md:py-24">
          <div className="grid gap-14 lg:grid-cols-[1fr_1.2fr]">
            <Reveal>
              <div className="space-y-8">
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name="mail" size={22} weight="duotone" />
                  </div>
                  <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-base-content/60">
                    Email
                  </h2>
                  <a href={`mailto:${site.email}`} className="mt-1 block text-lg font-medium link link-hover">
                    {site.email}
                  </a>
                </div>
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name="pin" size={22} weight="duotone" />
                  </div>
                  <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-base-content/60">
                    Location
                  </h2>
                  <p className="mt-1 text-lg font-medium">{site.location}</p>
                  <p className="mt-1 text-sm text-base-content/60">
                    Full address and registration details to follow.
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <div className="rounded-box border border-base-300 bg-base-100 p-7 md:p-8">
                <ContactForm />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <Section tint>
        <Container>
          <Reveal>
            <SectionHeading title="Common questions" />
          </Reveal>
          <div className="mt-10">
            <Faq items={faqs} />
          </div>
        </Container>
      </Section>
    </>
  );
}
