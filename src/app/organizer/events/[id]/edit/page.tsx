import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getEventById, getOrganizerByOwnerId, getAllCategories } from "@/lib/db/data";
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

  const [event, organizer, categories] = await Promise.all([
    getEventById(id),
    getOrganizerByOwnerId(session.user.id),
    getAllCategories(),
  ]);
  if (!event) notFound();

  const isOwner = organizer && event.organizerId === organizer.id;
  if (!isOwner && session.user.role !== "admin") redirect("/organizer/events");

  const boundAction = updateEventAction.bind(null, event.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Edit event</h1>
      <p className="mt-1 text-sm text-muted-foreground">{event.title}</p>

      <div className="mt-6">
        <EventForm action={boundAction} event={event} submitLabel="Save changes" categories={categories} />
      </div>
    </div>
  );
}
