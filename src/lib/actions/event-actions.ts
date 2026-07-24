"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  createEvent, updateEvent, deleteEvent, getEventById,
  getOrCreateOrganizerProfile, getOrganizerByOwnerId, slugify, getAllEvents,
} from "@/lib/db/data";
import type { Event, EventFormat, EventType } from "@/types";

export interface EventFormState {
  error?: string;
}

function parseEventFields(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const categoryIds = formData.getAll("categoryIds").map(String);
  const tags = String(formData.get("tags") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return {
    title,
    tagline: String(formData.get("tagline") ?? "").trim(),
    description: String(formData.get("description") ?? "").trim(),
    coverImage:
      String(formData.get("coverImage") ?? "").trim() ||
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80",
    categoryIds,
    type: String(formData.get("type") ?? "meetup") as EventType,
    format: String(formData.get("format") ?? "in-person") as EventFormat,
    status: String(formData.get("status") ?? "draft") as Event["status"],
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? formData.get("startDate") ?? ""),
    timezone: String(formData.get("timezone") ?? "America/New_York").trim(),
    venueName: String(formData.get("venueName") ?? "").trim() || undefined,
    venueAddress: String(formData.get("venueAddress") ?? "").trim() || undefined,
    city: String(formData.get("city") ?? "").trim() || undefined,
    country: String(formData.get("country") ?? "").trim() || undefined,
    virtualUrl: String(formData.get("virtualUrl") ?? "").trim() || undefined,
    price: Number(formData.get("price") ?? 0) || 0,
    currency: String(formData.get("currency") ?? "USD"),
    capacity: Math.max(1, Number(formData.get("capacity") ?? 50) || 50),
    tags,
  };
}

async function requireOrganizer() {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };
  if (session.user.role !== "organizer" && session.user.role !== "admin") {
    return { error: "forbidden" as const };
  }
  return { session };
}

export async function createEventAction(
  _prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  const check = await requireOrganizer();
  if ("error" in check) return { error: "You must be an approved organizer to create events." };

  const fields = parseEventFields(formData);
  if (!fields.title || !fields.startDate) {
    return { error: "Title and start date are required." };
  }

  const organizer = await getOrCreateOrganizerProfile(
    check.session.user.id,
    check.session.user.name ?? "New Organizer"
  );

  let slug = slugify(fields.title);
  const allEvents = await getAllEvents();
  if (allEvents.some((e) => e.slug === slug)) slug = `${slug}-${Date.now().toString(36)}`;

  await createEvent({
    slug,
    ...fields,
    registeredCount: 0,
    organizerId: organizer.id,
    speakerIds: [],
    schedule: [],
    featured: false,
  });

  revalidatePath("/organizer/events");
  revalidatePath("/events");
  redirect("/organizer/events");
}

export async function updateEventAction(
  eventId: string,
  _prevState: EventFormState,
  formData: FormData
): Promise<EventFormState> {
  const check = await requireOrganizer();
  if ("error" in check) return { error: "You must be an approved organizer to edit events." };

  const event = await getEventById(eventId);
  if (!event) return { error: "Event not found." };

  const organizer = await getOrganizerByOwnerId(check.session.user.id);
  const isOwner = organizer && event.organizerId === organizer.id;
  if (!isOwner && check.session.user.role !== "admin") {
    return { error: "You don't have permission to edit this event." };
  }

  const fields = parseEventFields(formData);
  if (!fields.title || !fields.startDate) {
    return { error: "Title and start date are required." };
  }

  await updateEvent(eventId, fields);

  revalidatePath("/organizer/events");
  revalidatePath(`/events/${event.slug}`);
  revalidatePath("/events");
  redirect("/organizer/events");
}

export async function deleteEventAction(eventId: string) {
  const check = await requireOrganizer();
  if ("error" in check) return { error: check.error };

  const event = await getEventById(eventId);
  if (!event) return { error: "not-found" as const };

  const organizer = await getOrganizerByOwnerId(check.session.user.id);
  const isOwner = organizer && event.organizerId === organizer.id;
  if (!isOwner && check.session.user.role !== "admin") {
    return { error: "forbidden" as const };
  }

  await deleteEvent(eventId);
  revalidatePath("/organizer/events");
  revalidatePath("/events");
  return { success: true as const };
}

export async function toggleEventStatusAction(eventId: string, status: Event["status"]) {
  const check = await requireOrganizer();
  if ("error" in check) return { error: check.error };

  const event = await getEventById(eventId);
  if (!event) return { error: "not-found" as const };

  const organizer = await getOrganizerByOwnerId(check.session.user.id);
  const isOwner = organizer && event.organizerId === organizer.id;
  if (!isOwner && check.session.user.role !== "admin") {
    return { error: "forbidden" as const };
  }

  await updateEvent(eventId, { status });
  revalidatePath("/organizer/events");
  revalidatePath("/events");
  revalidatePath(`/events/${event.slug}`);
  return { success: true as const };
}
