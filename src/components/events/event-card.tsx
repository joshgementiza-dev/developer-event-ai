import Link from "next/link";
import Image from "next/image";
import { MapPin, Calendar, Wifi } from "lucide-react";
import type { Event, Category } from "@/types";
import { Badge } from "@/components/ui/badge";
import { FavoriteButton } from "@/components/events/favorite-button";
import { formatDateRange, formatPrice, formatEventType } from "@/lib/format";

const typeAccent: Record<Event["type"], string> = {
  conference: "text-chart-1",
  workshop: "text-chart-3",
  hackathon: "text-chart-2",
  webinar: "text-chart-4",
  meetup: "text-chart-5",
};

export function EventCard({
  event,
  favorited = false,
  isLoggedIn = false,
  categories = [],
}: {
  event: Event;
  favorited?: boolean;
  isLoggedIn?: boolean;
  categories?: Category[];
}) {
  const category = categories.find((c) => event.categoryIds.includes(c.id));
  const location =
    event.format === "virtual" ? "Virtual" : [event.city, event.country].filter(Boolean).join(", ");

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_0_0_1px_var(--primary),0_16px_40px_-16px_rgba(215,251,63,0.25)]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src={event.coverImage}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/0" />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-background/90 text-foreground backdrop-blur border-none font-mono-code text-[10px] uppercase tracking-wider">
            {formatEventType(event.type)}
          </Badge>
          {category && (
            <Badge variant="outline" className="bg-background/70 backdrop-blur border-border font-mono-code text-[10px] uppercase tracking-wider">
              {category.name}
            </Badge>
          )}
        </div>
        <div className="absolute right-3 top-3">
          <FavoriteButton eventId={event.id} initialFavorited={favorited} isLoggedIn={isLoggedIn} size="sm" />
        </div>
        <div className="absolute bottom-3 left-3">
          <span className={`font-mono-code text-xs font-medium ${typeAccent[event.type]} bg-background/90 backdrop-blur px-2 py-1 rounded`}>
            {formatPrice(event.price, event.currency)}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-display text-lg font-medium leading-snug text-balance group-hover:text-primary transition-colors">
            {event.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">{event.tagline}</p>
        </div>

        <div className="mt-auto flex flex-col gap-1.5 pt-2 border-t border-border/70">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono-code">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            {formatDateRange(event.startDate, event.endDate)}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-mono-code">
            {event.format === "virtual" ? (
              <Wifi className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <MapPin className="h-3.5 w-3.5 shrink-0" />
            )}
            <span className="truncate">{location}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
