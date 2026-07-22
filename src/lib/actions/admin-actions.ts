"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { categories, events, getUserById, slugify } from "@/lib/mock-data";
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

  const user = getUserById(userId);
  if (!user) return { error: "not-found" as const };

  user.organizerStatus = "approved";
  user.role = "organizer";

  revalidatePath("/admin/organizers");
  revalidatePath("/admin/users");
  return { success: true as const };
}

export async function rejectOrganizerAction(userId: string) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const user = getUserById(userId);
  if (!user) return { error: "not-found" as const };

  user.organizerStatus = "rejected";

  revalidatePath("/admin/organizers");
  revalidatePath("/admin/users");
  return { success: true as const };
}

export async function setUserRoleAction(userId: string, role: UserRole) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const user = getUserById(userId);
  if (!user) return { error: "not-found" as const };

  user.role = role;
  if (role === "organizer" && user.organizerStatus !== "approved") user.organizerStatus = "approved";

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
  if (categories.some((c) => c.slug === slug)) slug = `${slug}-${Date.now().toString(36)}`;

  categories.push({ id: `c-${Date.now()}`, slug, name, description, icon, eventCount: 0 });

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return {};
}

export async function deleteCategoryAction(categoryId: string) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const inUse = events.some((e) => e.categoryIds.includes(categoryId));
  if (inUse) return { error: "in-use" as const };

  const idx = categories.findIndex((c) => c.id === categoryId);
  if (idx === -1) return { error: "not-found" as const };
  categories.splice(idx, 1);

  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  return { success: true as const };
}
