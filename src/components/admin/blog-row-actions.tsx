"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { BlogPost } from "@/types";
import { Button } from "@/components/ui/button";
import { deleteBlogPostAction } from "@/lib/actions/blog-actions";

export function BlogRowActions({ post }: { post: BlogPost }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon"
        render={<Link href={`/admin/blog/${post.id}/edit`} />}
        nativeButton={false}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        disabled={isPending}
        onClick={() => {
          if (!window.confirm(`Delete "${post.title}"?`)) return;
          startTransition(async () => {
            const res = await deleteBlogPostAction(post.id);
            if ("error" in res) {
              toast.error("Couldn't delete post.");
            } else {
              toast.success("Post deleted.");
              router.refresh();
            }
          });
        }}
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4 text-destructive" />
        )}
      </Button>
    </div>
  );
}
