import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { getAllOrganizers } from "@/lib/db/data";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Organizers",
  description: "Communities and companies publishing events on DevEvents.",
};

export default async function OrganizersPage() {
  const organizers = await getAllOrganizers();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col items-start justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Community</p>
          <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">All organizers</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            The communities and companies publishing events on DevEvents.
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href="/register?role=organizer" />}>
          Become an organizer
        </Button>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {organizers.map((org) => (
          <Link
            key={org.id}
            href={`/organizers/${org.slug}`}
            className="flex items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-secondary">
              <Image src={org.logo} alt={org.name} fill sizes="56px" className="object-cover" unoptimized />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-display text-lg font-medium truncate">{org.name}</p>
                {org.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />}
              </div>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{org.description}</p>
              <p className="mt-2 font-mono-code text-xs text-muted-foreground">
                {org.eventIds.length} event{org.eventIds.length === 1 ? "" : "s"} · {org.location}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
