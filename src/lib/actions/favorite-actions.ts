"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { favoriteEventIds } from "@/lib/mock-data";

export async function toggleFavorite(eventId: string) {
  const session = await auth();
  if (!session?.user) {
    return { error: "unauthenticated" as const };
  }
  const userId = session.user.id;
  const list = favoriteEventIds[userId] ?? (favoriteEventIds[userId] = []);
  const idx = list.indexOf(eventId);
  const favorited = idx < 0;
  if (favorited) {
    list.push(eventId);
  } else {
    list.splice(idx, 1);
  }
  revalidatePath("/dashboard/favorites");
  revalidatePath("/events");
  return { favorited };
}

export async function isFavorited(userId: string | undefined, eventId: string) {
  if (!userId) return false;
  return (favoriteEventIds[userId] ?? []).includes(eventId);
}
