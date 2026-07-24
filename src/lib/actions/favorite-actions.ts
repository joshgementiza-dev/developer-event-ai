"use server";

import { auth } from "@/lib/auth";
import { isFavorited as isFavoritedDb, toggleFavoriteDb } from "@/lib/db/data";
import { revalidatePath } from "next/cache";

export async function toggleFavorite(eventId: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const favorited = await toggleFavoriteDb(session.user.id, eventId);

  revalidatePath("/dashboard/favorites");
  revalidatePath("/events");
  return { favorited };
}

export async function isFavorited(userId: string | undefined, eventId: string) {
  if (!userId) return false;
  return isFavoritedDb(userId, eventId);
}
