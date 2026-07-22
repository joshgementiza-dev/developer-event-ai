"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { notifications } from "@/lib/mock-data";

export async function markNotificationRead(id: string) {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  const n = notifications.find((n) => n.id === id && n.userId === session.user.id);
  if (n) n.read = true;

  revalidatePath("/dashboard/notifications");
  return { success: true as const };
}

export async function markAllNotificationsRead() {
  const session = await auth();
  if (!session?.user) return { error: "unauthenticated" as const };

  for (const n of notifications) {
    if (n.userId === session.user.id) n.read = true;
  }

  revalidatePath("/dashboard/notifications");
  return { success: true as const };
}
