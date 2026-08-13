import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/blocks";
import { MembershipApplicationForm } from "@/components/features/applications/MembershipApplicationForm";
import { applicationCopy } from "@/lib/copy/applications";
import { loadApplicationCatalog } from "@/lib/applications/typeCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Associate membership application",
  description: "Apply for Associate membership of the Blockchain Association of Namibia.",
};

export default async function AssociateApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ persona?: string }>;
}) {
  const { persona } = await searchParams;
  const defaultPersona =
    persona === "Student" || persona === "Professional" ? persona : undefined;
  const catalog = await loadApplicationCatalog();

  return (
    <>
      <PageHero title={applicationCopy.associateTitle} lead={applicationCopy.associateLead} />
      <Section>
        <Container>
          <div className="mx-auto max-w-3xl">
            <MembershipApplicationForm typeCode="associate" defaultPersona={defaultPersona} catalog={catalog} />
          </div>
        </Container>
      </Section>
    </>
  );
}
