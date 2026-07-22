import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarSearch } from "lucide-react";
import { auth } from "@/lib/auth";
import { categories, favoriteEventIds } from "@/lib/mock-data";
import { queryEvents } from "@/lib/query-events";
import { EventCard } from "@/components/events/event-card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState } from "@/components/shared/empty-state";

export async function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return { title: category.name, description: category.description };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();

  const session = await auth();
  const isLoggedIn = !!session?.user;
  const favoriteIds = session?.user ? favoriteEventIds[session.user.id] ?? [] : [];

  const { items } = queryEvents({ category: [category.id], perPage: 100 });

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex items-start gap-4 border-b border-border pb-8">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <CategoryIcon name={category.icon} className="h-6 w-6" />
        </div>
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Category</p>
          <h1 className="mt-1 font-display text-3xl font-medium tracking-tight sm:text-4xl">{category.name}</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">{category.description}</p>
        </div>
      </div>

      <div className="mt-8">
        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((event) => (
              <EventCard key={event.id} event={event} favorited={favoriteIds.includes(event.id)} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        ) : (
          <EmptyState icon={CalendarSearch} title="No events yet" description="Check back soon — new events are added regularly." />
        )}
      </div>
    </div>
  );
}
