import { HeroSearch } from "@/components/home/hero-search";
import { getAllEvents } from "@/lib/db/data";
import { formatCompactNumber } from "@/lib/format";

export async function Hero() {
  const events = await getAllEvents();
  const upcoming = events.filter((e) => e.status === "published").length;
  const attendees = events.reduce((sum, e) => sum + e.registeredCount, 0);

  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black_40%,transparent_100%)]" />
      <div className="absolute -top-24 right-[-10%] h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute top-40 left-[-10%] h-72 w-72 rounded-full bg-[color:var(--accent)]/10 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="flex items-center gap-2 font-mono-code text-xs text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          {formatCompactNumber(upcoming)} events live right now
        </div>

        <h1 className="mt-5 max-w-3xl font-display text-4xl font-medium leading-[1.08] tracking-tight text-balance sm:text-5xl md:text-6xl">
          Every developer event worth your time,{" "}
          <span className="italic text-primary">in one place.</span>
        </h1>

        <p className="mt-6 max-w-xl text-base text-muted-foreground sm:text-lg">
          Conferences, workshops, hackathons, webinars, and meetups —
          discovered, organized, and tracked without the twelve open tabs.
        </p>

        <div className="mt-8 max-w-xl">
          <HeroSearch />
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-10 gap-y-4 font-mono-code text-sm text-muted-foreground">
          <div>
            <span className="text-foreground font-medium">{events.length}+</span> events
          </div>
          <div>
            <span className="text-foreground font-medium">{formatCompactNumber(attendees)}</span> registered developers
          </div>
          <div>
            <span className="text-foreground font-medium">40+</span> cities
          </div>
        </div>
      </div>
    </section>
  );
}
