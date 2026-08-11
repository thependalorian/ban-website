import { Reveal } from "@/components/Reveal";
import { Icon } from "@/components/Icon";

export type FaqItem = { q: string; a: string };

// Accessible accordion list built on native <details>. Shared by Membership, Contact, etc.
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="grid max-w-3xl gap-3">
      {items.map((f) => (
        <Reveal key={f.q}>
          <details className="group rounded-box border border-base-300 bg-base-100 p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <Icon
                name="arrow"
                size={18}
                className="shrink-0 rotate-90 text-base-content/50 transition-transform group-open:-rotate-90"
              />
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-base-content/75">{f.a}</p>
          </details>
        </Reveal>
      ))}
    </div>
  );
}
