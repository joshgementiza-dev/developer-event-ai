import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarDays, Users, DollarSign, TrendingUp } from "lucide-react";
import { auth } from "@/lib/auth";
import { getOrganizerByOwnerId, getEventsByOrganizerId } from "@/lib/db/data";
import { formatPrice } from "@/lib/format";
import { StatCard } from "@/components/dashboard/stat-card";
import { RegistrationsChart } from "@/components/organizer/registrations-chart";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Organizer overview" };

export default async function OrganizerOverviewPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const organizer = await getOrganizerByOwnerId(session.user.id);
  const myEvents = organizer ? await getEventsByOrganizerId(organizer.id) : [];
  const published = myEvents.filter((e) => e.status === "published");
  const totalAttendees = myEvents.reduce((sum, e) => sum + e.registeredCount, 0);
  const revenue = myEvents.reduce((sum, e) => sum + e.registeredCount * e.price, 0);

  const chartData = myEvents.slice(0, 6).map((e) => ({
    name: e.title.length > 16 ? e.title.slice(0, 16) + "…" : e.title,
    registered: e.registeredCount,
    capacity: e.capacity,
  }));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-display text-2xl font-medium tracking-tight">Overview</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {organizer?.name ?? "Your organizer profile"} · {organizer?.verified ? "Verified" : "Unverified"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total events" value={myEvents.length} icon={CalendarDays} />
        <StatCard label="Published" value={published.length} icon={TrendingUp} />
        <StatCard label="Attendees" value={totalAttendees} icon={Users} />
        <StatCard label="Revenue" value={formatPrice(revenue) === "Free" ? "$0" : formatPrice(revenue)} icon={DollarSign} />
      </div>

      <section>
        <h2 className="font-display text-lg font-medium">Registrations by event</h2>
        <div className="mt-4 rounded-lg border border-border bg-card p-4">
          {chartData.length > 0 ? (
            <RegistrationsChart data={chartData} />
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="No events yet"
              description="Create your first event to see analytics here."
              action={
                <Link href="/organizer/events/new" className="text-sm font-medium text-primary hover:underline">
                  Create an event →
                </Link>
              }
            />
          )}
        </div>
      </section>
    </div>
  );
}
