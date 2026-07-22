"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { getUserById } from "@/lib/mock-data";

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

  const user = getUserById(session.user.id);
  if (!user) return { error: "User not found." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  user.name = name;
  user.bio = String(formData.get("bio") ?? "").trim() || undefined;
  user.location = String(formData.get("location") ?? "").trim() || undefined;
  user.github = String(formData.get("github") ?? "").trim() || undefined;
  user.twitter = String(formData.get("twitter") ?? "").trim() || undefined;
  user.website = String(formData.get("website") ?? "").trim() || undefined;

  revalidatePath("/dashboard/profile");
  revalidatePath("/", "layout");
  return { success: true };
}
