import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAllEvents, getOrganizerById } from "@/lib/db/data";
import { formatDateShort, formatEventType, formatPrice } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EventRowActions } from "@/components/organizer/event-row-actions";

export const metadata: Metadata = { title: "All events" };

const statusVariant: Record<string, string> = {
  published: "bg-primary/15 text-primary border-primary/30",
  draft: "bg-muted text-muted-foreground border-border",
  cancelled: "bg-destructive/10 text-destructive border-destructive/30",
  completed: "bg-[color:var(--chart-3)]/15 text-[color:var(--chart-3)] border-[color:var(--chart-3)]/30",
};

export default async function AdminEventsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const events = await getAllEvents();
  const sorted = [...events].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const organizerNames = new Map<string, string>();
  await Promise.all(
    [...new Set(sorted.map((e) => e.organizerId))].map(async (id) => {
      const org = await getOrganizerById(id);
      if (org) organizerNames.set(id, org.name);
    })
  );

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">All events</h1>
      <p className="mt-1 text-sm text-muted-foreground">{events.length} events across every organizer</p>

      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Event</TableHead>
              <TableHead>Organizer</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Price</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sorted.map((event) => (
              <TableRow key={event.id}>
                <TableCell className="max-w-52 truncate font-medium">
                  <Link href={`/events/${event.slug}`} className="hover:text-primary">
                    {event.title}
                  </Link>
                </TableCell>
                <TableCell className="max-w-40 truncate text-muted-foreground">
                  {organizerNames.get(event.organizerId) ?? "—"}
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
                <TableCell className="font-mono-code text-xs">{formatPrice(event.price, event.currency)}</TableCell>
                <TableCell className="text-right">
                  <EventRowActions event={event} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
