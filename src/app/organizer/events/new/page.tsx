import type { Metadata } from "next";
import { EventForm } from "@/components/organizer/event-form";
import { createEventAction } from "@/lib/actions/event-actions";

export const metadata: Metadata = { title: "Create event" };

export default function NewEventPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Create event</h1>
      <p className="mt-1 text-sm text-muted-foreground">Save as a draft or publish it right away.</p>

      <div className="mt-6">
        <EventForm action={createEventAction} submitLabel="Create event" />
      </div>
    </div>
  );
}
