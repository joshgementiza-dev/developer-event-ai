"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { markNotificationReadDb, markAllNotificationsReadDb } from "@/lib/db/data";

export async function markNotificationRead(id: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  await markNotificationReadDb(id, session.user.id);

  revalidatePath("/dashboard/notifications");
  return { success: true as const };
}

export async function markAllNotificationsRead() {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  await markAllNotificationsReadDb(session.user.id);

  revalidatePath("/dashboard/notifications");
  return { success: true as const };
}
