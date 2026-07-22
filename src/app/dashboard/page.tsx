import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Ticket, Heart, CalendarClock, ArrowRight } from "lucide-react";
import { auth } from "@/lib/auth";
import { events, tickets, favoriteEventIds, isUpcoming } from "@/lib/mock-data";
import { EventCard } from "@/components/events/event-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardOverviewPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const myTickets = tickets.filter((t) => t.userId === userId && t.status !== "cancelled");
  const myEvents = myTickets
    .map((t) => events.find((e) => e.id === t.eventId))
    .filter((e): e is NonNullable<typeof e> => !!e);
  const upcomingRegistered = myEvents.filter(isUpcoming).sort(
    (a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
  );
  const favoriteIds = favoriteEventIds[userId] ?? [];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight">
          Welcome back, {session.user.name?.split(" ")[0]}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Here&apos;s what&apos;s on your radar.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming" value={upcomingRegistered.length} icon={CalendarClock} hint="Registered events" />
        <StatCard label="Tickets" value={myTickets.length} icon={Ticket} hint="Confirmed & checked-in" />
        <StatCard label="Favorites" value={favoriteIds.length} icon={Heart} hint="Saved for later" />
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-medium">Your upcoming events</h2>
          <Link href="/dashboard/tickets" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
            All tickets <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="mt-4">
          {upcomingRegistered.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingRegistered.slice(0, 3).map((event) => (
                <EventCard key={event.id} event={event} favorited={favoriteIds.includes(event.id)} isLoggedIn />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming events"
              description="Browse events and register to see them here."
              action={
                <Link href="/events" className="text-sm font-medium text-primary hover:underline">
                  Browse events →
                </Link>
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}
