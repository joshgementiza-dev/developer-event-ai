import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { auth } from "@/lib/auth";
import { getOrganizerByOwnerId, getEventsByOrganizerId, getTicketsByEventId, getUserById } from "@/lib/db/data";
import { formatDateShort } from "@/lib/format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EventPicker } from "@/components/organizer/event-picker";
import { CheckInButton } from "@/components/organizer/check-in-button";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Attendees" };

const statusVariant: Record<string, string> = {
  confirmed: "bg-primary/15 text-primary border-primary/30",
  pending: "bg-[color:var(--chart-5)]/15 text-[color:var(--chart-5)] border-[color:var(--chart-5)]/30",
  "checked-in": "bg-[color:var(--chart-3)]/15 text-[color:var(--chart-3)] border-[color:var(--chart-3)]/30",
  cancelled: "bg-muted text-muted-foreground border-border",
};

export default async function AttendeesPage({
  searchParams,
}: {
  searchParams: Promise<{ eventId?: string }>;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const organizer = await getOrganizerByOwnerId(session.user.id);
  const myEvents = organizer ? await getEventsByOrganizerId(organizer.id) : [];

  const { eventId } = await searchParams;
  const activeEventId = eventId ?? myEvents[0]?.id;
  const activeEvent = myEvents.find((e) => e.id === activeEventId);

  const tickets = activeEvent ? await getTicketsByEventId(activeEvent.id) : [];
  const attendees = (
    await Promise.all(
      tickets.map(async (t) => {
        const user = await getUserById(t.userId);
        return {
          ticketId: t.id,
          userId: t.userId,
          name: user?.name ?? "Unknown",
          email: user?.email ?? "",
          image: user?.image,
          status: t.status,
          registeredAt: t.purchasedAt,
        };
      })
    )
  ).sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Attendees</h1>
      <p className="mt-1 text-sm text-muted-foreground">See who&apos;s registered for each of your events.</p>

      <div className="mt-6 max-w-xs">
        <EventPicker events={myEvents} activeEventId={activeEventId} />
      </div>

      <div className="mt-6">
        {attendees.length > 0 ? (
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Attendee</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead />
                </TableRow>
              </TableHeader>
              <TableBody>
                {attendees.map((a) => (
                  <TableRow key={a.ticketId}>
                    <TableCell className="flex items-center gap-2.5 font-medium">
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={a.image} alt={a.name} />
                        <AvatarFallback className="text-[10px]">{a.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      {a.name}
                    </TableCell>
                    <TableCell className="font-mono-code text-xs text-muted-foreground">{a.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusVariant[a.status]}>
                        {a.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono-code text-xs text-muted-foreground">
                      {formatDateShort(a.registeredAt)}
                    </TableCell>
                    <TableCell>
                      {a.status === "confirmed" && (
                        <CheckInButton ticketId={a.ticketId} />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <EmptyState icon={Users} title="No attendees yet" description="Once people register, they'll show up here." />
        )}
      </div>
    </div>
  );
}
