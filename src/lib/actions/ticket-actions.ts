"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { events, tickets, notifications, getEventBySlug } from "@/lib/mock-data";

function generateTicketCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return `DEV-${code}-${new Date().getFullYear()}`;
}

export async function registerForEvent(eventSlug: string, tier = "General Admission") {
  const session = await auth();
  if (!session?.user) {
    return { error: "unauthenticated" as const };
  }

  const event = getEventBySlug(eventSlug);
  if (!event) return { error: "not-found" as const };

  const existing = tickets.find((t) => t.eventId === event.id && t.userId === session.user.id && t.status !== "cancelled");
  if (existing) return { error: "already-registered" as const, ticket: existing };

  if (event.registeredCount >= event.capacity) {
    return { error: "sold-out" as const };
  }

  const ticket = {
    id: `tk-${Date.now()}`,
    code: generateTicketCode(),
    eventId: event.id,
    userId: session.user.id,
    status: "confirmed" as const,
    tier,
    purchasedAt: new Date().toISOString(),
  };
  tickets.push(ticket);
  event.registeredCount += 1;

  notifications.unshift({
    id: `n-${Date.now()}`,
    userId: session.user.id,
    title: "Ticket confirmed",
    message: `You're registered for ${event.title}.`,
    read: false,
    type: "ticket",
    createdAt: new Date().toISOString(),
  });

  revalidatePath(`/events/${eventSlug}`);
  revalidatePath("/dashboard/tickets");
  revalidatePath("/dashboard");
  return { success: true as const, ticket };
}

export async function cancelTicket(ticketId: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const ticket = tickets.find((t) => t.id === ticketId && t.userId === session.user.id);
  if (!ticket) return { error: "not-found" as const };

  ticket.status = "cancelled";
  const event = events.find((e) => e.id === ticket.eventId);
  if (event) event.registeredCount = Math.max(0, event.registeredCount - 1);

  revalidatePath("/dashboard/tickets");
  revalidatePath("/dashboard");
  return { success: true as const };
}
