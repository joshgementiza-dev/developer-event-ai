"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { Event, Ticket } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDateShort } from "@/lib/format";
import { cancelTicket } from "@/lib/actions/ticket-actions";

const statusVariant: Record<Ticket["status"], string> = {
  confirmed: "bg-primary/15 text-primary border-primary/30",
  pending: "bg-[color:var(--chart-5)]/15 text-[color:var(--chart-5)] border-[color:var(--chart-5)]/30",
  "checked-in": "bg-[color:var(--chart-3)]/15 text-[color:var(--chart-3)] border-[color:var(--chart-3)]/30",
  cancelled: "bg-muted text-muted-foreground border-border",
};

export function TicketRow({ ticket, event }: { ticket: Ticket; event: Event }) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center">
      <Link href={`/events/${event.slug}`} className="relative h-20 w-32 shrink-0 overflow-hidden rounded-md">
        <Image src={event.coverImage} alt="" fill sizes="128px" className="object-cover" />
      </Link>

      <div className="min-w-0 flex-1">
        <Link href={`/events/${event.slug}`} className="font-medium hover:text-primary transition-colors">
          {event.title}
        </Link>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatDateShort(event.startDate)} · {ticket.tier}
        </p>
        <Link href={`/dashboard/tickets/${ticket.id}`} className="mt-1 font-mono-code text-xs text-muted-foreground hover:text-primary transition-colors">
          {ticket.code} →
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <Badge variant="outline" className={statusVariant[ticket.status]}>
          {ticket.status}
        </Badge>
        {ticket.status !== "cancelled" && ticket.status !== "checked-in" && (
          <Button
            variant="ghost"
            size="icon"
            disabled={isPending}
            onClick={() => {
              if (!window.confirm(`Cancel your ticket for "${event.title}"?`)) return;
              startTransition(async () => {
                const res = await cancelTicket(ticket.id);
                if ("error" in res) toast.error("Couldn't cancel ticket.");
                else toast.success("Ticket cancelled.");
              });
            }}
          >
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />}
          </Button>
        )}
      </div>
    </div>
  );
}
