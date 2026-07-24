import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarPlus, ListChecks } from "lucide-react";
import { auth } from "@/lib/auth";
import { getOrganizerByOwnerId, getEventsByOrganizerId } from "@/lib/db/data";
import { formatDateShort, formatEventType, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EventRowActions } from "@/components/organizer/event-row-actions";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "My events" };

const statusVariant: Record<string, string> = {
  published: "bg-primary/15 text-primary border-primary/30",
  draft: "bg-muted text-muted-foreground border-border",
  cancelled: "bg-destructive/10 text-destructive border-destructive/30",
  completed: "bg-[color:var(--chart-3)]/15 text-[color:var(--chart-3)] border-[color:var(--chart-3)]/30",
};

export default async function OrganizerEventsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const organizer = await getOrganizerByOwnerId(session.user.id);
  const myEvents = organizer
    ? (await getEventsByOrganizerId(organizer.id)).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    : [];

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight">My events</h1>
          <p className="mt-1 text-sm text-muted-foreground">{myEvents.length} total</p>
        </div>
        <Button nativeButton={false} render={<Link href="/organizer/events/new" />}>
          <CalendarPlus className="h-4 w-4" /> Create event
        </Button>
      </div>

      <div className="mt-6">
        {myEvents.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myEvents.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="max-w-52 truncate font-medium">
                      <Link href={`/events/${event.slug}`} className="hover:text-primary">
                        {event.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{formatEventType(event.type)}</TableCell>
                    <TableCell className="font-mono-code text-xs text-muted-foreground">
                      {formatDateShort(event.startDate)}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusVariant[event.status]}>
                        {event.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono-code text-xs">
                      {event.registeredCount}/{event.capacity}
                    </TableCell>
                    <TableCell className="font-mono-code text-xs">{formatPrice(event.price, event.currency)}</TableCell>
                    <TableCell className="text-right">
                      <EventRowActions event={event} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState
            icon={ListChecks}
            title="No events yet"
            description="Create your first event to start accepting registrations."
            action={
              <Button size="sm" nativeButton={false} render={<Link href="/organizer/events/new" />}>
                Create event
              </Button>
            }
          />
        )}
      </div>
    </div>
  );
}
