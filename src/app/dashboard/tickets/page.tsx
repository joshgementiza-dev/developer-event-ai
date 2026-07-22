import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Ticket as TicketIcon } from "lucide-react";
import { auth } from "@/lib/auth";
import { events, tickets } from "@/lib/mock-data";
import { TicketRow } from "@/components/dashboard/ticket-row";
import { EmptyState } from "@/components/shared/empty-state";

export const metadata: Metadata = { title: "Tickets" };

export default async function TicketsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const myTickets = tickets
    .filter((t) => t.userId === session.user.id)
    .sort((a, b) => new Date(b.purchasedAt).getTime() - new Date(a.purchasedAt).getTime());

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Tickets</h1>
      <p className="mt-1 text-sm text-muted-foreground">Every event you&apos;ve registered for.</p>

      <div className="mt-6 space-y-3">
        {myTickets.length > 0 ? (
          myTickets.map((ticket) => {
            const event = events.find((e) => e.id === ticket.eventId);
            if (!event) return null;
            return <TicketRow key={ticket.id} ticket={ticket} event={event} />;
          })
        ) : (
          <EmptyState
            icon={TicketIcon}
            title="No tickets yet"
            description="Register for an event to see your ticket here."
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
