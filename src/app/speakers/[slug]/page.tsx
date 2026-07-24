import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Globe } from "lucide-react";
import { auth } from "@/lib/auth";
import { getSpeakerBySlug, getEventById, getFavoriteEventIds } from "@/lib/db/data";
import { EventCard } from "@/components/events/event-card";
import { GithubIcon, XIcon } from "@/components/shared/brand-icons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const speaker = await getSpeakerBySlug(slug);
  if (!speaker) return {};
  return { title: speaker.name, description: speaker.bio };
}

export default async function SpeakerDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();
  const isLoggedIn = !!session?.user;

  const [speaker, favoriteIds] = await Promise.all([
    getSpeakerBySlug(slug),
    session?.user ? getFavoriteEventIds(session.user.id) : Promise.resolve([]),
  ]);
  if (!speaker) notFound();

  const speakerEvents = (
    await Promise.all(speaker.eventIds.map((id) => getEventById(id)))
  ).filter(Boolean) as Awaited<ReturnType<typeof getEventById>>[];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col items-start gap-6 border-b border-border pb-10 sm:flex-row sm:items-center">
        <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/30">
          <Image src={speaker.image} alt={speaker.name} fill sizes="112px" className="object-cover" />
        </div>
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight">{speaker.name}</h1>
          <p className="mt-1 text-muted-foreground">
            {speaker.title} at <span className="text-foreground">{speaker.company}</span>
          </p>
          <div className="mt-3 flex items-center gap-3">
            {speaker.github && (
              <a href={`https://github.com/${speaker.github}`} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary">
                <GithubIcon className="h-4.5 w-4.5" />
              </a>
            )}
            {speaker.twitter && (
              <a href={`https://x.com/${speaker.twitter}`} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary">
                <XIcon className="h-4.5 w-4.5" />
              </a>
            )}
            {speaker.website && (
              <a href={speaker.website} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary">
                <Globe className="h-4.5 w-4.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-xl font-medium">About</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">{speaker.bio}</p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-xl font-medium">
          Speaking at {speakerEvents.length} event{speakerEvents.length === 1 ? "" : "s"}
        </h2>
        {speakerEvents.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {speakerEvents.map((event) => (
              <EventCard key={event!.id} event={event!} favorited={favoriteIds.includes(event!.id)} isLoggedIn={isLoggedIn} />
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">No upcoming events scheduled.</p>
        )}
      </section>

      <div className="mt-10">
        <Link href="/speakers" className="text-sm text-muted-foreground hover:text-primary">
          ← All speakers
        </Link>
      </div>
    </div>
  );
}
