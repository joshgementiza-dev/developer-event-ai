import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { createBlogPostAction } from "@/lib/actions/blog-actions";
import { BlogPostForm } from "@/components/admin/blog-post-form";

export const metadata: Metadata = { title: "New blog post" };

export default function NewBlogPostPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/admin/blog"
        className="mb-6 flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
      >
        <ChevronLeft className="h-4 w-4" />
        Blog posts
      </Link>
      <h1 className="font-display text-2xl font-medium tracking-tight">New blog post</h1>
      <div className="mt-6">
        <BlogPostForm action={createBlogPostAction} />
      </div>
    </div>
  );
}
