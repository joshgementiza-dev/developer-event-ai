import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Calendar, MapPin, Wifi, CheckCircle2, ArrowLeft } from "lucide-react";
import { auth } from "@/lib/auth";
import { getTicketById, getEventById } from "@/lib/db/data";
import { formatDateRange, formatDateLong } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CalendarButton } from "@/components/events/calendar-button";
import { TicketQrCode } from "@/components/dashboard/ticket-qr-code";

export const metadata: Metadata = { title: "Ticket confirmation" };

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const ticket = await getTicketById(id);
  if (!ticket || ticket.userId !== session.user.id) notFound();

  const event = await getEventById(ticket.eventId);
  if (!event) notFound();

  const location =
    event.format === "virtual"
      ? "Virtual event"
      : [event.venueName, event.city, event.country].filter(Boolean).join(", ");

  const statusClasses: Record<typeof ticket.status, string> = {
    confirmed: "bg-primary/15 text-primary border-primary/30",
    pending: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    "checked-in": "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    cancelled: "bg-muted text-muted-foreground border-border",
  };

  return (
    <div>
      <Link
        href="/dashboard/tickets"
        className="mb-6 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All tickets
      </Link>

      <div className="flex items-center gap-2.5">
        <CheckCircle2 className="h-6 w-6 text-primary" />
        <h1 className="font-display text-2xl font-medium tracking-tight">Ticket confirmed</h1>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        You&apos;re registered. We&apos;ll send a reminder before the event.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
        {/* Ticket card */}
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="relative h-40 w-full overflow-hidden">
            <Image src={event.coverImage} alt="" fill sizes="800px" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
          </div>

          <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-medium">{event.title}</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">{event.tagline}</p>
              </div>
              <Badge variant="outline" className={statusClasses[ticket.status]}>
                {ticket.status}
              </Badge>
            </div>

            <Separator className="my-5" />

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="font-medium">{formatDateRange(event.startDate, event.endDate)}</p>
                  <p className="text-xs text-muted-foreground">{formatDateLong(event.startDate)}</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                {event.format === "virtual" ? (
                  <Wifi className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                )}
                <div>
                  <p className="font-medium">{event.venueName ?? "Virtual"}</p>
                  <p className="text-xs text-muted-foreground">{location}</p>
                </div>
              </div>
            </div>

            <Separator className="my-5" />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-muted-foreground">Ticket code</p>
                <p className="mt-0.5 font-mono-code text-lg font-medium tracking-widest text-primary">
                  {ticket.code}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{ticket.tier}</p>
              </div>
              <CalendarButton
                title={event.title}
                description={event.tagline}
                startDate={event.startDate}
                endDate={event.endDate}
                location={location}
                url={`${process.env.NEXT_PUBLIC_URL ?? "http://localhost:3000"}/events/${event.slug}`}
                size="sm"
              />
            </div>
          </div>
        </div>

        {/* QR code */}
        <div className="flex flex-col items-center justify-start gap-4 rounded-xl border border-border bg-card p-6">
          <p className="text-sm font-medium">Scan at check-in</p>
          <TicketQrCode value={ticket.code} />
          <p className="font-mono-code text-xs text-muted-foreground">{ticket.code}</p>
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        <Link href={`/events/${event.slug}`} className="underline underline-offset-4 hover:text-foreground">
          Back to event page
        </Link>
      </p>
    </div>
  );
}
