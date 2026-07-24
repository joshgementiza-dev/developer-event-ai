"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  getUserById, updateUser, getAllEvents,
  createCategory, deleteCategory, slugify,
} from "@/lib/db/data";
import type { UserRole } from "@/types";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "forbidden" as const };
  }
  return { session };
}

export async function approveOrganizerAction(userId: string) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const user = await getUserById(userId);
  if (!user) return { error: "not-found" as const };

  await updateUser(userId, { organizerStatus: "approved", role: "organizer" });

  revalidatePath("/admin/organizers");
  revalidatePath("/admin/users");
  return { success: true as const };
}

export async function rejectOrganizerAction(userId: string) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const user = await getUserById(userId);
  if (!user) return { error: "not-found" as const };

  await updateUser(userId, { organizerStatus: "rejected" });

  revalidatePath("/admin/organizers");
  revalidatePath("/admin/users");
  return { success: true as const };
}

export async function setUserRoleAction(userId: string, role: UserRole) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const user = await getUserById(userId);
  if (!user) return { error: "not-found" as const };

  const update: Parameters<typeof updateUser>[1] = { role };
  if (role === "organizer" && user.organizerStatus !== "approved") {
    update.organizerStatus = "approved";
  }

  await updateUser(userId, update);
  revalidatePath("/admin/users");
  return { success: true as const };
}

export async function createCategoryAction(
  _prevState: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const check = await requireAdmin();
  if ("error" in check) return { error: "Admins only." };

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const icon = String(formData.get("icon") ?? "Globe");
  if (!name) return { error: "Name is required." };

  let slug = slugify(name);
  const { getAllCategories } = await import("@/lib/db/data");
  const existing = await getAllCategories();
  if (existing.some((c) => c.slug === slug)) slug = `${slug}-${Date.now().toString(36)}`;

  await createCategory({ slug, name, description, icon });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return {};
}

export async function deleteCategoryAction(categoryId: string) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const allEvents = await getAllEvents();
  const inUse = allEvents.some((e) => e.categoryIds.includes(categoryId));
  if (inUse) return { error: "in-use" as const };

  const deleted = await deleteCategory(categoryId);
  if (!deleted) return { error: "not-found" as const };

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return { success: true as const };
}
