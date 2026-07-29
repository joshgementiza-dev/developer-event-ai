import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllBlogPosts } from "@/lib/db/data";
import { formatDateShort } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BlogRowActions } from "@/components/admin/blog-row-actions";

export const metadata: Metadata = { title: "Blog posts" };

export default async function AdminBlogPage() {
  const posts = await getAllBlogPosts();

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-medium tracking-tight">Blog posts</h1>
          <p className="mt-1 text-sm text-muted-foreground">{posts.length} posts</p>
        </div>
        <Button render={<Link href="/admin/blog/new" />} size="sm" nativeButton={false}>
          <Plus className="h-4 w-4" />
          New post
        </Button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Author</TableHead>
              <TableHead>Tags</TableHead>
              <TableHead>Published</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-12 text-center text-muted-foreground">
                  No posts yet.{" "}
                  <Link href="/admin/blog/new" className="text-primary hover:underline">
                    Create the first one.
                  </Link>
                </TableCell>
              </TableRow>
            )}
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell className="max-w-72 font-medium">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary transition-colors" target="_blank">
                    {post.title}
                  </Link>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">{post.authorName}</TableCell>
                <TableCell className="font-mono-code text-xs text-muted-foreground">
                  {post.tags.slice(0, 3).join(", ") || "—"}
                </TableCell>
                <TableCell className="font-mono-code text-xs text-muted-foreground">
                  {formatDateShort(post.publishedAt)}
                </TableCell>
                <TableCell className="text-right">
                  <BlogRowActions post={post} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
