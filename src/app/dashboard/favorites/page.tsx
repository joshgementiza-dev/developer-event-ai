import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Heart } from "lucide-react";
import { auth } from "@/lib/auth";
import { getFavoriteEventIds, getEventById } from "@/lib/db/data";
import { EventCard } from "@/components/events/event-card";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Favorites" };

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const favoriteIds = await getFavoriteEventIds(session.user.id);
  const favoriteEvents = (await Promise.all(favoriteIds.map((id) => getEventById(id)))).filter(Boolean);

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Favorites</h1>
      <p className="mt-1 text-sm text-muted-foreground">Events you&apos;ve saved for later.</p>

      <div className="mt-6">
        {favoriteEvents.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favoriteEvents.map((event) => (
              <EventCard key={event!.id} event={event!} favorited isLoggedIn />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Heart}
            title="No favorites yet"
            description="Tap the heart on any event to save it here."
            action={
              <Link href="/events" className="text-sm font-medium text-primary hover:underline">
                Browse events →
              </Link>
            }
          />
        )}
      </div>
    </div>
  );
}
