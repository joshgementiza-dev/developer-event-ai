"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { updateUser } from "@/lib/db/data";

export interface ProfileFormState {
  error?: string;
  success?: boolean;
}

export async function updateProfileAction(
  _prevState: ProfileFormState,
  formData: FormData
): Promise<ProfileFormState> {
  const session = await auth();
  if (!session?.user) return { error: "You must be logged in." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  await updateUser(session.user.id, {
    name,
    bio: String(formData.get("bio") ?? "").trim() || undefined,
    location: String(formData.get("location") ?? "").trim() || undefined,
    github: String(formData.get("github") ?? "").trim() || undefined,
    twitter: String(formData.get("twitter") ?? "").trim() || undefined,
    website: String(formData.get("website") ?? "").trim() || undefined,
  });

  revalidatePath("/dashboard/profile");
  revalidatePath("/", "layout");
  return { success: true };
}
