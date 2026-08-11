import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHero, Section } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { applicationCopy } from "@/lib/copy/applications";

export const metadata: Metadata = {
  title: "Apply for membership",
  description:
    "Apply for Corporate or Associate membership of the Blockchain Association of Namibia. Applications are reviewed before activation.",
};

const paths = [
  {
    href: "/apply/corporate",
    title: "Corporate",
    body: "Registered companies, institutions, NGOs, and public bodies. Review includes company documents and an authorised representative.",
    icon: "handshake",
  },
  {
    href: "/apply/associate",
    title: "Associate",
    body: "Individuals — students, professionals, researchers, and practitioners joining in a personal capacity.",
    icon: "users",
  },
];

export default function ApplyPage() {
  return (
    <>
      <PageHero title={applicationCopy.chooseTitle} lead={applicationCopy.chooseLead} />
      <Section>
        <Container>
          <div className="grid gap-6 md:grid-cols-2">
            {paths.map((p) => (
              <Link
                key={p.href}
                href={p.href}
                className="flex h-full flex-col rounded-box border border-base-300 bg-base-100 p-7 transition hover:border-primary"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon name={p.icon} size={22} weight="duotone" />
                </div>
                <h2 className="mt-4 text-xl font-semibold">{p.title}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-base-content/70">{p.body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary">
                  Start application <Icon name="arrow" size={16} weight="bold" />
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-8 max-w-2xl text-sm text-base-content/70">
            Already approved and ready to pay?{" "}
            <Link href="/signup" className="link link-primary">
              Create your account and pay
            </Link>
            .
          </p>
        </Container>
      </Section>
    </>
  );
}
