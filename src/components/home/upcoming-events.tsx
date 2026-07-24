import { getAllEvents, getAllCategories } from "@/lib/db/data";
import { EventCard } from "@/components/events/event-card";
import { SectionHeading } from "@/components/shared/section-heading";

export async function UpcomingEvents({
  favoriteIds,
  isLoggedIn,
}: {
  favoriteIds: string[];
  isLoggedIn: boolean;
}) {
  const [events, categories] = await Promise.all([getAllEvents(), getAllCategories()]);
  const upcoming = events
    .filter((e) => e.status === "published" && new Date(e.startDate).getTime() >= Date.now())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 bg-card/30 border-y border-border">
      <SectionHeading
        eyebrow="Coming up"
        title="Upcoming events"
        description="Sorted by what's happening soonest."
        action={{ href: "/events", label: "Browse all events" }}
      />
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            favorited={favoriteIds.includes(event.id)}
            isLoggedIn={isLoggedIn}
            categories={categories}
          />
        ))}
      </div>
    </section>
  );
}
