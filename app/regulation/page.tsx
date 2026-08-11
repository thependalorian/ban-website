import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section, SectionHeading, ClosingCTA } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "Regulation",
  description:
    "A plain-language guide to Namibia's Virtual Assets Act, 2023, and how BAN engages on policy. Educational only, not legal advice.",
};

const facts = [
  {
    icon: "scales",
    title: "There is a law",
    body: "The Virtual Assets Act, 2023 (Act 10 of 2023) provides for the licensing and regulation of virtual asset service providers in Namibia.",
  },
  {
    icon: "shield",
    title: "A regulator oversees it",
    body: "A designated Regulatory Authority licenses and supervises providers, supported by the Financial Intelligence Centre.",
  },
  {
    icon: "users",
    title: "Who it covers",
    body: "It applies to businesses that provide virtual asset services, such as exchange, transfer, custody, and token offerings.",
  },
];

const status = [
  { item: "Virtual Assets Act, 2023 enacted", state: "In force" },
  { item: "Regulatory Authority designated", state: "In place" },
  { item: "Provider licensing regime", state: "Operating" },
  { item: "Public register of licensed providers", state: "Maintained by the Authority" },
];

export default function RegulationPage() {
  return (
    <>
      <PageHero
        title="Blockchain regulation in Namibia"
        lead="A plain-language guide to the Virtual Assets Act, 2023, and how BAN engages on policy. This page is educational only and is not legal or financial advice."
      />

      <Section>
        <Container>
          <Reveal>
            <SectionHeading title="The essentials" />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {facts.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.05}>
                <div className="h-full rounded-box border border-base-300 bg-base-100 p-7">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon name={f.icon} size={22} weight="duotone" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-base-content/70">{f.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>

      <Section tint>
        <Container>
          <Reveal>
            <SectionHeading
              title="Adoption tracker"
              lead="A simple view of where key parts of Namibia's virtual asset framework stand."
            />
          </Reveal>
          <Reveal delay={0.05}>
            <div className="mt-8 overflow-x-auto">
              <table className="table max-w-3xl">
                <thead>
                  <tr>
                    <th>Milestone</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {status.map((s) => (
                    <tr key={s.item}>
                      <td className="font-medium">{s.item}</td>
                      <td>
                        <span className="badge badge-primary badge-outline">{s.state}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </Container>
      </Section>

      <Section>
        <Container>
          <Reveal>
            <div className="max-w-2xl rounded-box border border-base-300 bg-base-200/40 p-7">
              <h2 className="text-lg font-semibold tracking-tight">Where BAN fits</h2>
              <p className="mt-3 text-sm leading-relaxed text-base-content/75">
                The Blockchain Association of Namibia is a non-profit membership body. We are not a
                regulator and not a licensed virtual asset service provider. We engage constructively
                with government and the Regulatory Authority to help make regulation clear, sound, and
                well understood, and we help the public understand what the law means.
              </p>
            </div>
          </Reveal>
        </Container>
      </Section>

      <ClosingCTA
        title="Working on blockchain policy?"
        lead="Partner with us or join to contribute to policy engagement in Namibia."
      >
        <Link href="/membership#partners" className="btn btn-primary">Partner With Us</Link>
        <Link href="/what-we-do#policy-regulation" className="btn btn-ghost">Our policy work</Link>
      </ClosingCTA>
    </>
  );
}
