import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getBlogPostById } from "@/lib/db/data";
import { updateBlogPostAction } from "@/lib/actions/blog-actions";
import { BlogPostForm } from "@/components/admin/blog-post-form";

export const metadata: Metadata = { title: "Edit blog post" };

export default async function EditBlogPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getBlogPostById(id);
  if (!post) notFound();

  const boundAction = updateBlogPostAction.bind(null, post.id);

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/blog"
        className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Blog posts
      </Link>
      <h1 className="font-display text-2xl font-medium tracking-tight">Edit post</h1>
      <p className="mt-1 text-sm text-muted-foreground">{post.title}</p>
      <div className="mt-6">
        <BlogPostForm action={boundAction} post={post} />
      </div>
    </div>
  );
}
