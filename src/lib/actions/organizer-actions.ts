"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/mock-data";

export interface OrganizerApplicationState {
  error?: string;
  success?: boolean;
}

export async function applyAsOrganizer(
  _prevState: OrganizerApplicationState,
  _formData: FormData
): Promise<OrganizerApplicationState> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  const user = getUserById(session.user.id);
  if (!user) return { error: "User not found." };
  if (user.organizerStatus === "pending") return { error: "Your application is already under review." };
  if (user.organizerStatus === "approved") return { error: "You're already an approved organizer." };

  user.organizerStatus = "pending";

  revalidatePath("/dashboard/organizer-application");
  revalidatePath("/dashboard");
  revalidatePath("/admin/organizers");
  return { success: true };
}
