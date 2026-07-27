import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  MapPin,
  Wifi,
  Users,
  Clock,
  BadgeCheck,
  ExternalLink,
} from "lucide-react";
import { auth } from "@/lib/auth";
import {
  getEventBySlug, getAllCategories, getAllSpeakers,
  getOrganizerById, isFavorited, getActiveTicket, isOnWaitlistDb,
} from "@/lib/db/data";
import { queryEvents } from "@/lib/query-events";
import { formatDateLong, formatDateRange, formatEventType, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { FavoriteButton } from "@/components/events/favorite-button";
import { RegisterButton } from "@/components/events/register-button";
import { ShareButton } from "@/components/events/share-button";
import { CalendarButton } from "@/components/events/calendar-button";
import { EventCard } from "@/components/events/event-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return {};
  return {
    title: event.title,
    description: event.tagline,
    openGraph: { title: event.title, description: event.tagline, images: [event.coverImage] },
  };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  const isLoggedIn = !!session?.user;

  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const [allCategories, allSpeakers, organizer, favorited, activeTicket, onWaitlist, relatedResult] = await Promise.all([
    getAllCategories(),
    getAllSpeakers(),
    getOrganizerById(event.organizerId),
    session?.user ? isFavorited(session.user.id, event.id) : Promise.resolve(false),
    session?.user ? getActiveTicket(session.user.id, event.id) : Promise.resolve(null),
    session?.user ? isOnWaitlistDb(session.user.id, event.id) : Promise.resolve(false),
    queryEvents({ category: event.categoryIds, perPage: 4 }),
  ]);

  const alreadyRegistered = !!activeTicket;
  const eventCategories = allCategories.filter((c) => event.categoryIds.includes(c.id));
  const eventSpeakers = allSpeakers.filter((s) => event.speakerIds.includes(s.id));
  const relatedEvents = relatedResult.items.filter((e) => e.id !== event.id).slice(0, 3);

  const location =
    event.format === "virtual" ? "Virtual event" : [event.venueName, event.city, event.country].filter(Boolean).join(", ");
  const percentFull = Math.min(100, Math.round((event.registeredCount / event.capacity) * 100));
  const spotsLeft = Math.max(0, event.capacity - event.registeredCount);

  return (
    <div>
      <div className="relative h-[42vh] min-h-80 w-full overflow-hidden border-b border-border">
        <Image src={event.coverImage} alt="" fill priority className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
        <div className="absolute inset-0 bg-grid opacity-20" />

        <div className="relative mx-auto flex h-full max-w-5xl flex-col justify-end px-4 pb-8 sm:px-6 lg:px-8">
          <nav className="mb-4 flex items-center gap-1.5 font-mono-code text-xs text-muted-foreground">
            <Link href="/events" className="hover:text-foreground">Events</Link>
            <span>/</span>
            <span className="text-foreground truncate max-w-64">{event.title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-primary text-primary-foreground border-none font-mono-code text-[10px] uppercase tracking-wider">
              {formatEventType(event.type)}
            </Badge>
            {eventCategories.map((c) => (
              <Badge key={c.id} variant="outline" className="bg-background/70 backdrop-blur font-mono-code text-[10px] uppercase tracking-wider">
                {c.name}
              </Badge>
            ))}
            {event.status === "completed" && (
              <Badge variant="outline" className="bg-background/70 backdrop-blur text-muted-foreground">Past event</Badge>
            )}
          </div>
          <h1 className="mt-3 max-w-3xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl md:text-5xl">
            {event.title}
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground sm:text-lg">{event.tagline}</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_320px]">
          <div className="min-w-0 space-y-12">
            <section>
              <h2 className="font-display text-xl font-medium">About this event</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {event.description}
              </p>
              {event.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {event.tags.map((tag) => (
                    <span key={tag} className="rounded-full border border-border px-2.5 py-1 font-mono-code text-xs text-muted-foreground">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {event.schedule.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-medium">Schedule</h2>
                <ol className="mt-4 space-y-0">
                  {event.schedule.map((item, idx) => {
                    const itemSpeakers = allSpeakers.filter((s) => item.speakerIds?.includes(s.id));
                    return (
                      <li key={item.id} className="relative flex gap-4 pb-8 last:pb-0">
                        <div className="flex flex-col items-center">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-primary/40 bg-primary/10 font-mono-code text-[10px] text-primary">
                            {idx + 1}
                          </span>
                          {idx < event.schedule.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
                        </div>
                        <div className="min-w-0 flex-1 pb-2">
                          <p className="font-mono-code text-xs text-primary">{item.time}</p>
                          <p className="mt-1 font-medium">{item.title}</p>
                          {item.description && <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>}
                          {itemSpeakers.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {itemSpeakers.map((s) => (
                                <Link
                                  key={s.id}
                                  href={`/speakers/${s.slug}`}
                                  className="flex items-center gap-1.5 rounded-full bg-secondary px-2 py-1 text-xs hover:bg-secondary/70"
                                >
                                  <span className="relative h-4 w-4 overflow-hidden rounded-full">
                                    <Image src={s.image} alt="" fill sizes="16px" className="object-cover" />
                                  </span>
                                  {s.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {eventSpeakers.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-medium">Speakers</h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {eventSpeakers.map((speaker) => (
                    <Link
                      key={speaker.id}
                      href={`/speakers/${speaker.slug}`}
                      className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:border-primary/50"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                        <Image src={speaker.image} alt={speaker.name} fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{speaker.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {speaker.title} · {speaker.company}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section>
              <h2 className="font-display text-xl font-medium">Venue</h2>
              <div className="mt-4 flex items-start gap-3 rounded-lg border border-border p-4">
                {event.format === "virtual" ? <Wifi className="mt-0.5 h-5 w-5 shrink-0 text-primary" /> : <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />}
                <div>
                  <p className="font-medium">{event.venueName ?? "Virtual"}</p>
                  <p className="text-sm text-muted-foreground">{event.venueAddress ?? location}</p>
                  {event.virtualUrl && (
                    <p className="mt-1 font-mono-code text-xs text-muted-foreground">Link shared after registration</p>
                  )}
                </div>
              </div>
            </section>

            {organizer && (
              <section>
                <h2 className="font-display text-xl font-medium">Organized by</h2>
                <Link
                  href={`/organizers/${organizer.slug}`}
                  className="mt-4 flex items-center gap-4 rounded-lg border border-border p-4 transition-colors hover:border-primary/50"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-secondary">
                    <Image src={organizer.logo} alt={organizer.name} fill sizes="48px" className="object-cover" unoptimized />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="font-medium truncate">{organizer.name}</p>
                      {organizer.verified && <BadgeCheck className="h-4 w-4 text-primary" />}
                    </div>
                    <p className="mt-0.5 text-sm text-muted-foreground line-clamp-1">{organizer.description}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Link>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:h-fit">
            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="font-display text-2xl font-medium">
                  {formatPrice(event.price, event.currency)}
                </span>
                <div className="flex items-center gap-2">
                  <FavoriteButton eventId={event.id} initialFavorited={favorited} isLoggedIn={isLoggedIn} size="sm" />
                  <ShareButton title={event.title} />
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{formatDateRange(event.startDate, event.endDate)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span>{formatDateLong(event.startDate)}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {event.format === "virtual" ? (
                    <Wifi className="h-4 w-4 shrink-0 text-muted-foreground" />
                  ) : (
                    <MapPin className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span>{location}</span>
                </div>
              </div>

              <Separator className="my-4" />

              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" /> {event.registeredCount} / {event.capacity} registered
                  </span>
                  <span>{spotsLeft} left</span>
                </div>
                <Progress value={percentFull} className="mt-2 h-1.5" />
              </div>

              <div className="mt-5">
                <RegisterButton
                  eventSlug={event.slug}
                  isLoggedIn={isLoggedIn}
                  alreadyRegistered={alreadyRegistered}
                  soldOut={spotsLeft === 0}
                  onWaitlist={onWaitlist}
                  price={event.price}
                  currency={event.currency}
                />
                <div className="mt-3">
                  <CalendarButton
                    title={event.title}
                    description={event.tagline}
                    startDate={event.startDate}
                    endDate={event.endDate}
                    location={location}
                    url={`http://localhost:3000/events/${event.slug}`}
                    size="sm"
                  />
                </div>
              </div>
            </div>
          </aside>
        </div>

        {relatedEvents.length > 0 && (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="font-display text-xl font-medium">More like this</h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedEvents.map((e) => (
                <EventCard
                  key={e.id}
                  event={e}
                  favorited={false}
                  isLoggedIn={isLoggedIn}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
