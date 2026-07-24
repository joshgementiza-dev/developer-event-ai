import type { Metadata } from "next";
import { CalendarSearch } from "lucide-react";
import { auth } from "@/lib/auth";
import { getAllCategories, getFavoriteEventIds } from "@/lib/db/data";
import { queryEvents, parseListParam, type EventSort } from "@/lib/query-events";
import { EventCard } from "@/components/events/event-card";
import { EventFilters } from "@/components/events/event-filters";
import { EventToolbar } from "@/components/events/event-toolbar";
import { ResultsPagination } from "@/components/shared/results-pagination";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = {
  title: "Events",
  description: "Search and filter developer conferences, workshops, hackathons, webinars, and meetups.",
};

type SearchParams = Record<string, string | string[] | undefined>;

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const session = await auth();
  const isLoggedIn = !!session?.user;

  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  const [{ items, total, totalPages, page }, categories, favoriteIds] = await Promise.all([
    queryEvents({
      q: first(sp.q),
      category: parseListParam(sp.category),
      type: parseListParam(sp.type),
      format: parseListParam(sp.format),
      price: (first(sp.price) as "all" | "free" | "paid") ?? "all",
      featured: first(sp.featured) === "true",
      sort: (first(sp.sort) as EventSort) ?? "date-asc",
      page: Number(first(sp.page) ?? 1),
    }),
    getAllCategories(),
    session?.user ? getFavoriteEventIds(session.user.id) : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-border pb-8">
        <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Discover</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">
          {first(sp.q) ? `Results for "${first(sp.q)}"` : "All events"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {total} event{total === 1 ? "" : "s"} found
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <EventFilters categories={categories} />
          </div>
        </aside>

        <div>
          <EventToolbar categories={categories} />

          {items.length > 0 ? (
            <>
              <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    favorited={favoriteIds.includes(event.id)}
                    isLoggedIn={isLoggedIn}
                    categories={categories}
                  />
                ))}
              </div>
              <ResultsPagination page={page} totalPages={totalPages} />
            </>
          ) : (
            <EmptyState
              icon={CalendarSearch}
              title="No events match your filters"
              description="Try broadening your search or clearing a few filters."
              className="mt-6"
            />
          )}
        </div>
      </div>
    </div>
  );
}
