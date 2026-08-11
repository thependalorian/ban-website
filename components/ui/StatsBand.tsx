import { Container, Section } from "@/components/blocks";
import { Reveal } from "@/components/Reveal";

export type Stat = {
  value: string;
  label: string;
};

// Editorial stat strip (no card chrome): large figures separated by rules.
// Values must be true facts or real database counts, never aspirational numbers.
export function StatsBand({ items, tint = true }: { items: Stat[]; tint?: boolean }) {
  return (
    <Section tint={tint} size="sm">
      <Container>
        <dl className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-base-300">
          {items.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05}>
              <div className="lg:px-8 lg:first:pl-0 lg:last:pr-0">
                <dd className="text-4xl font-bold tracking-tight text-primary md:text-5xl">
                  {s.value}
                </dd>
                <dt className="mt-2 text-sm font-medium text-base-content/70">{s.label}</dt>
              </div>
            </Reveal>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
