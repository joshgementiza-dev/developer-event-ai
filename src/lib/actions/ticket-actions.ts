"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  getEventBySlug, getActiveTicket, createTicket,
  cancelTicket as cancelTicketDb, createNotification, updateEvent, getEventById,
  checkInTicketDb, joinWaitlistDb, leaveWaitlistDb, isOnWaitlistDb,
} from "@/lib/db/data";

function generateTicketCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `DEV-${code}-${new Date().getFullYear()}`;
}

export async function registerForEvent(eventSlug: string, tier = "General Admission") {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const event = await getEventBySlug(eventSlug);
  if (!event) return { error: "not-found" as const };

  const existing = await getActiveTicket(session.user.id, event.id);
  if (existing) return { error: "already-registered" as const, ticket: existing };

  if (event.registeredCount >= event.capacity) return { error: "sold-out" as const };

  const ticket = await createTicket({
    code: generateTicketCode(),
    eventId: event.id,
    userId: session.user.id,
    tier,
  });

  await updateEvent(event.id, { registeredCount: event.registeredCount + 1 });

  await createNotification({
    userId: session.user.id,
    title: "Ticket confirmed",
    message: `You're registered for ${event.title}.`,
    type: "ticket",
  });

  revalidatePath(`/events/${eventSlug}`);
  revalidatePath("/dashboard/tickets");
  revalidatePath("/dashboard");
  return { success: true as const, ticket };
}

export async function checkInTicket(ticketId: string) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "organizer" && session.user.role !== "admin")) {
    return { error: "forbidden" as const };
  }
  const ok = await checkInTicketDb(ticketId);
  if (!ok) return { error: "not-found" as const };
  revalidatePath("/organizer/attendees");
  return { success: true as const };
}

export async function joinWaitlist(eventSlug: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const event = await getEventBySlug(eventSlug);
  if (!event) return { error: "not-found" as const };

  if (event.registeredCount < event.capacity) return { error: "not-full" as const };

  const existing = await getActiveTicket(session.user.id, event.id);
  if (existing) return { error: "already-registered" as const };

  const already = await isOnWaitlistDb(session.user.id, event.id);
  if (already) return { error: "already-waitlisted" as const };

  await joinWaitlistDb(session.user.id, event.id);
  revalidatePath(`/events/${eventSlug}`);
  return { success: true as const };
}

export async function leaveWaitlist(eventSlug: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const event = await getEventBySlug(eventSlug);
  if (!event) return { error: "not-found" as const };

  await leaveWaitlistDb(session.user.id, event.id);
  revalidatePath(`/events/${eventSlug}`);
  return { success: true as const };
}

export async function cancelTicket(ticketId: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const { getTicketsByUserId } = await import("@/lib/db/data");
  const tickets = await getTicketsByUserId(session.user.id);
  const ticket = tickets.find((t) => t.id === ticketId);
  if (!ticket) return { error: "not-found" as const };

  const cancelled = await cancelTicketDb(ticketId, session.user.id);
  if (!cancelled) return { error: "not-found" as const };

  const event = await getEventById(ticket.eventId);
  if (event) await updateEvent(event.id, { registeredCount: Math.max(0, event.registeredCount - 1) });

  revalidatePath("/dashboard/tickets");
  revalidatePath("/dashboard");
  return { success: true as const };
}
