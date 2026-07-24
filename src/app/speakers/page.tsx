import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllSpeakers } from "@/lib/db/data";
import { GithubIcon, XIcon } from "@/components/shared/brand-icons";

export const metadata: Metadata = {
  title: "Speakers",
  description: "Meet the engineers and researchers speaking at DevEvents.",
};

export default async function SpeakersPage() {
  const speakers = await getAllSpeakers();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Community</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">All speakers</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        The people leading talks and workshops across DevEvents.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {speakers.map((speaker) => (
          <Link
            key={speaker.id}
            href={`/speakers/${speaker.slug}`}
            className="group flex items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
              <Image src={speaker.image} alt={speaker.name} fill sizes="56px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-lg font-medium truncate">{speaker.name}</p>
              <p className="text-sm text-muted-foreground truncate">
                {speaker.title} · {speaker.company}
              </p>
              <div className="mt-2 flex items-center gap-2.5 text-muted-foreground">
                {speaker.github && <GithubIcon className="h-3.5 w-3.5" />}
                {speaker.twitter && <XIcon className="h-3.5 w-3.5" />}
                <span className="font-mono-code text-xs">{speaker.eventIds.length} event{speaker.eventIds.length === 1 ? "" : "s"}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
