"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import {
  createBlogPost, updateBlogPost, deleteBlogPost,
  getAllBlogPosts, getBlogPostById, slugify,
} from "@/lib/db/data";

export interface BlogPostFormState {
  error?: string;
}

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { error: "forbidden" as const };
  }
  return { session };
}

function parseFormData(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const excerpt = String(formData.get("excerpt") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const coverImage = String(formData.get("coverImage") ?? "").trim();
  const tagsRaw = String(formData.get("tags") ?? "").trim();
  const readTimeMinutes = Math.max(1, Number(formData.get("readTimeMinutes") ?? 5));
  const publishedAt = String(formData.get("publishedAt") ?? "").trim();
  const tags = tagsRaw ? tagsRaw.split(",").map((t) => t.trim()).filter(Boolean) : [];
  return { title, excerpt, content, coverImage, tags, readTimeMinutes, publishedAt };
}

function validate(fields: ReturnType<typeof parseFormData>): string | null {
  if (!fields.title) return "Title is required.";
  if (!fields.excerpt) return "Excerpt is required.";
  if (!fields.content) return "Content is required.";
  if (!fields.coverImage) return "Cover image URL is required.";
  if (!fields.publishedAt) return "Published date is required.";
  return null;
}

export async function createBlogPostAction(
  _prevState: BlogPostFormState,
  formData: FormData
): Promise<BlogPostFormState> {
  const check = await requireAdmin();
  if ("error" in check) return { error: "Admins only." };

  const fields = parseFormData(formData);
  const err = validate(fields);
  if (err) return { error: err };

  let slug = slugify(fields.title);
  const existing = await getAllBlogPosts();
  if (existing.some((p) => p.slug === slug)) slug = `${slug}-${Date.now().toString(36)}`;

  await createBlogPost({
    slug,
    ...fields,
    authorId: check.session.user.id,
    authorName: check.session.user.name ?? "DevEvents Team",
    authorImage: check.session.user.image ?? "https://api.dicebear.com/9.x/shapes/svg?seed=admin",
  });

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  redirect("/admin/blog");
}

export async function updateBlogPostAction(
  postId: string,
  _prevState: BlogPostFormState,
  formData: FormData
): Promise<BlogPostFormState> {
  const check = await requireAdmin();
  if ("error" in check) return { error: "Admins only." };

  const fields = parseFormData(formData);
  const err = validate(fields);
  if (err) return { error: err };

  const updated = await updateBlogPost(postId, fields);
  if (!updated) return { error: "Post not found." };

  revalidatePath("/admin/blog");
  revalidatePath(`/blog/${updated.slug}`);
  revalidatePath("/blog");
  redirect("/admin/blog");
}

export async function deleteBlogPostAction(postId: string) {
  const check = await requireAdmin();
  if ("error" in check) return check;

  const post = await getBlogPostById(postId);
  if (!post) return { error: "not-found" as const };

  await deleteBlogPost(postId);

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true as const };
}
