import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, PageHero, Section, RenderedHtml } from "@/components/blocks";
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
  return { title: event.title, description: event.summary || event.title };
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();

  return (
    <>
      <PageHero title={event.title} lead={event.summary || undefined} />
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
            {event.past ? <span className="badge badge-ghost">Past event</span> : null}
          </div>
          {event.body ? (
            <div className="prose-ban mt-8 max-w-3xl">
              <RenderedHtml html={event.body} />
            </div>
          ) : null}
          {!event.past ? (
            <div className="mt-8 max-w-2xl">
              <EventRsvpForm eventTitle={event.title} eventSlug={event.slug} />
            </div>
          ) : null}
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
