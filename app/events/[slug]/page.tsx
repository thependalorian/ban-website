import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, PageHero, Section } from "@/components/blocks";
import { Icon } from "@/components/Icon";
import { EventRsvpForm } from "@/components/EventRsvpForm";
import { getEvent } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Events" };
  return { title: event.title, description: event.body };
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <>
      <PageHero title={event.title} lead={event.body} />
      <Section>
        <Container>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-base text-base-content/80">
            <span className="inline-flex items-center gap-1.5">
              <Icon name="calendar" size={18} />
              <strong>When:</strong> {event.when}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon name="pin" size={18} />
              <strong>Where:</strong> {event.where}
            </span>
          </div>
          <div className="mt-8 max-w-2xl">
            <EventRsvpForm eventTitle={event.title} eventSlug={event.slug} />
          </div>
          <div className="mt-10 border-t border-base-200 pt-6">
            <Link href="/events" className="btn btn-ghost btn-sm">
              <Icon name="arrow" size={16} weight="bold" className="rotate-180" />
              Back to all events
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
