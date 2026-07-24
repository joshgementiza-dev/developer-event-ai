import Link from "next/link";
import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { getAllOrganizers } from "@/lib/db/data";
import { SectionHeading } from "@/components/shared/section-heading";

export async function FeaturedOrganizers() {
  const organizers = await getAllOrganizers();

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 bg-card/30 border-y border-border">
      <SectionHeading
        eyebrow="Who's building"
        title="Featured organizers"
        description="Communities and companies publishing consistently great events."
        action={{ href: "/organizers", label: "All organizers" }}
      />
      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {organizers.slice(0, 3).map((org) => (
          <Link
            key={org.id}
            href={`/organizers/${org.slug}`}
            className="flex items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-secondary">
              <Image
                src={org.logo}
                alt={org.name}
                fill
                sizes="48px"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <p className="font-medium truncate">{org.name}</p>
                {org.verified && (
                  <BadgeCheck className="h-4 w-4 shrink-0 text-primary" />
                )}
              </div>
              <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                {org.description}
              </p>
              <p className="mt-2 font-mono-code text-[11px] text-muted-foreground">
                {org.eventIds.length} event
                {org.eventIds.length === 1 ? "" : "s"} · {org.location}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
