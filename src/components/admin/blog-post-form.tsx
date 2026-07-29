"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import type { BlogPost } from "@/types";
import type { BlogPostFormState } from "@/lib/actions/blog-actions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

interface BlogPostFormProps {
  action: (prevState: BlogPostFormState, formData: FormData) => Promise<BlogPostFormState>;
  post?: BlogPost;
}

const initialState: BlogPostFormState = {};

export function BlogPostForm({ action, post }: BlogPostFormProps) {
  const [state, formAction, isPending] = useActionState(action, initialState);

  const defaultPublishedAt = post
    ? new Date(post.publishedAt).toISOString().slice(0, 16)
    : new Date().toISOString().slice(0, 16);

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          name="title"
          required
          placeholder="Building AI-powered developer tools"
          defaultValue={post?.title}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="excerpt">Excerpt</Label>
        <Textarea
          id="excerpt"
          name="excerpt"
          required
          rows={2}
          placeholder="A short summary shown in the blog listing..."
          defaultValue={post?.excerpt}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="coverImage">Cover image URL</Label>
        <Input
          id="coverImage"
          name="coverImage"
          required
          type="url"
          placeholder="https://..."
          defaultValue={post?.coverImage}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="content">Content (Markdown)</Label>
        <Textarea
          id="content"
          name="content"
          required
          rows={20}
          placeholder={"# Heading\n\nWrite your post in Markdown..."}
          className="font-mono-code text-sm leading-relaxed"
          defaultValue={post?.content}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            name="tags"
            placeholder="ai, tools, webdev"
            defaultValue={post?.tags.join(", ")}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="readTimeMinutes">Read time (minutes)</Label>
          <Input
            id="readTimeMinutes"
            name="readTimeMinutes"
            type="number"
            min={1}
            max={120}
            defaultValue={post?.readTimeMinutes ?? 5}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="publishedAt">Published at</Label>
        <Input
          id="publishedAt"
          name="publishedAt"
          type="datetime-local"
          required
          defaultValue={defaultPublishedAt}
        />
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {post ? "Save changes" : "Publish post"}
        </Button>
        <Button variant="ghost" render={<Link href="/admin/blog" />} nativeButton={false}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
