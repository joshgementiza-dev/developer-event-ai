import { events } from "@/lib/mock-data";
import { EventCard } from "@/components/events/event-card";
import { SectionHeading } from "@/components/shared/section-heading";

export function FeaturedEvents({
  favoriteIds,
  isLoggedIn,
}: {
  favoriteIds: string[];
  isLoggedIn: boolean;
}) {
  const featured = events.filter((e) => e.featured && e.status === "published").slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeading
        eyebrow="Handpicked"
        title="Featured events"
        description="The events our community is talking about this season."
        action={{ href: "/events?featured=true", label: "View all featured" }}
      />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            favorited={favoriteIds.includes(event.id)}
            isLoggedIn={isLoggedIn}
          />
        ))}
      </div>
    </section>
  );
}
