import Image from "next/image";
import { Container, Section, SectionHeading } from "@/components/blocks";
import { listPartners } from "@/lib/partners";

// Partner logo wall, driven by the partners table. Renders nothing until real
// partners exist: no placeholder logos, ever.
export async function PartnerWall({ title = "Our partners" }: { title?: string }) {
  const items = await listPartners();
  if (items.length === 0) return null;

  return (
    <Section tint size="sm">
      <Container>
        <SectionHeading title={title} align="center" />
        <div className="mt-10 grid grid-cols-2 items-center gap-6 sm:grid-cols-3 lg:grid-cols-6">
          {items.map((p) => {
            const tile = p.logoUrl ? (
              <Image
                src={p.logoUrl}
                alt={p.name}
                width={160}
                height={80}
                unoptimized
                className="mx-auto max-h-16 w-auto object-contain opacity-80 transition-opacity hover:opacity-100"
              />
            ) : (
              <span className="block text-center text-sm font-semibold tracking-tight text-base-content/70">
                {p.name}
              </span>
            );
            return p.url ? (
              <a
                key={p.id}
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={p.name}
                className="rounded-box p-4 transition-colors hover:bg-base-100"
              >
                {tile}
              </a>
            ) : (
              <div key={p.id} className="p-4">
                {tile}
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
