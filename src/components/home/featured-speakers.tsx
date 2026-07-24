import Link from "next/link";
import Image from "next/image";
import { getAllSpeakers } from "@/lib/db/data";
import { SectionHeading } from "@/components/shared/section-heading";

export async function FeaturedSpeakers() {
  const speakers = await getAllSpeakers();
  const featured = speakers.slice(0, 6);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeading
        eyebrow="Who's talking"
        title="Featured speakers"
        description="Engineers and researchers shaping the conversations at these events."
        action={{ href: "/speakers", label: "All speakers" }}
      />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {featured.map((speaker) => (
          <Link
            key={speaker.id}
            href={`/speakers/${speaker.slug}`}
            className="group flex flex-col items-center gap-3 rounded-lg border border-transparent p-3 text-center transition-colors hover:border-border hover:bg-card"
          >
            <div className="relative h-20 w-20 overflow-hidden rounded-full ring-1 ring-border grayscale transition-all group-hover:grayscale-0 group-hover:ring-primary">
              <Image src={speaker.image} alt={speaker.name} fill sizes="80px" className="object-cover" />
            </div>
            <div>
              <p className="text-sm font-medium leading-tight">{speaker.name}</p>
              <p className="mt-0.5 font-mono-code text-[11px] text-muted-foreground">{speaker.company}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
