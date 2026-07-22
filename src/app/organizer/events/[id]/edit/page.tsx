import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { events, getOrganizerByOwnerId } from "@/lib/mock-data";
import { EventForm } from "@/components/organizer/event-form";
import { updateEventAction } from "@/lib/actions/event-actions";

export const metadata: Metadata = { title: "Edit event" };

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const event = events.find((e) => e.id === id);
  if (!event) notFound();

  const organizer = getOrganizerByOwnerId(session.user.id);
  const isOwner = organizer && event.organizerId === organizer.id;
  if (!isOwner && session.user.role !== "admin") redirect("/organizer/events");

  const boundAction = updateEventAction.bind(null, event.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Edit event</h1>
      <p className="mt-1 text-sm text-muted-foreground">{event.title}</p>

      <div className="mt-6">
        <EventForm action={boundAction} event={event} submitLabel="Save changes" />
      </div>
    </div>
  );
}
