import type { Metadata } from "next";
import { Container, PageHero, Section } from "@/components/blocks";
import { MembershipApplicationForm } from "@/components/features/applications/MembershipApplicationForm";
import { applicationCopy } from "@/lib/copy/applications";
import { loadApplicationCatalog } from "@/lib/applications/typeCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Corporate membership application",
  description: "Apply for Corporate membership of the Blockchain Association of Namibia.",
};

export default async function CorporateApplyPage() {
  const catalog = await loadApplicationCatalog();
  return (
    <>
      <PageHero title={applicationCopy.corporateTitle} lead={applicationCopy.corporateLead} />
      <Section>
        <Container>
          <div className="mx-auto max-w-3xl">
            <MembershipApplicationForm typeCode="corporate" catalog={catalog} />
          </div>
        </Container>
      </Section>
    </>
  );
}
