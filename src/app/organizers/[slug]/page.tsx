import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Globe, MapPin, CalendarSearch } from "lucide-react";
import { auth } from "@/lib/auth";
import { organizers, favoriteEventIds } from "@/lib/mock-data";
import { queryEvents } from "@/lib/query-events";
import { formatDateShort } from "@/lib/format";
import { EventCard } from "@/components/events/event-card";
import { EmptyState } from "@/components/shared/empty-state";

export async function generateStaticParams() {
  return organizers.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const organizer = organizers.find((o) => o.slug === slug);
  if (!organizer) return {};
  return { title: organizer.name, description: organizer.description };
}

export default async function OrganizerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const organizer = organizers.find((o) => o.slug === slug);
  if (!organizer) notFound();

  const session = await auth();
  const isLoggedIn = !!session?.user;
  const favoriteIds = session?.user ? favoriteEventIds[session.user.id] ?? [] : [];
  const { items } = queryEvents({ organizerId: organizer.id, perPage: 100 });

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col items-start gap-6 border-b border-border pb-10 sm:flex-row sm:items-center">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-secondary">
          <Image src={organizer.logo} alt={organizer.name} fill sizes="96px" className="object-cover" unoptimized />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-3xl font-medium tracking-tight">{organizer.name}</h1>
            {organizer.verified && <BadgeCheck className="h-5 w-5 text-primary" />}
          </div>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{organizer.description}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground">
            {organizer.location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" /> {organizer.location}
              </span>
            )}
            {organizer.website && (
              <a href={organizer.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-primary">
                <Globe className="h-3.5 w-3.5" /> {organizer.website.replace(/^https?:\/\//, "")}
              </a>
            )}
            <span className="font-mono-code">Member since {formatDateShort(organizer.memberSince)}</span>
          </div>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-xl font-medium">
          {items.length} event{items.length === 1 ? "" : "s"}
        </h2>
        {items.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((event) => (
              <EventCard key={event.id} event={event} favorited={favoriteIds.includes(event.id)} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        ) : (
          <EmptyState icon={CalendarSearch} title="No events published yet" className="mt-5" />
        )}
      </section>

      <div className="mt-10">
        <Link href="/organizers" className="text-sm text-muted-foreground hover:text-primary">
          ← All organizers
        </Link>
      </div>
    </div>
  );
}
