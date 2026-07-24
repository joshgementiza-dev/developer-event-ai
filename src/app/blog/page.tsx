import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAllBlogPosts } from "@/lib/db/data";
import { formatDateShort } from "@/lib/format";

export const metadata: Metadata = {
  title: "Blog",
  description: "Writing on organizing, speaking, and attending developer events.",
};

export default async function BlogPage() {
  const blogPosts = await getAllBlogPosts();
  const [featured, ...rest] = blogPosts;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Writing</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">Blog</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Notes on organizing, speaking, and getting the most out of developer events.
      </p>

      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="group mt-10 grid grid-cols-1 gap-6 overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-2"
        >
          <div className="relative aspect-[16/10] sm:aspect-auto">
            <Image src={featured.coverImage} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center p-6 sm:p-8">
            <p className="font-mono-code text-xs text-muted-foreground">
              {formatDateShort(featured.publishedAt)} · {featured.readTimeMinutes} min read
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-balance group-hover:text-primary transition-colors">
              {featured.title}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">{featured.excerpt}</p>
            <p className="mt-4 text-sm font-medium">{featured.authorName}</p>
          </div>
        </Link>
      )}

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {rest.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card"
          >
            <div className="relative aspect-[16/9]">
              <Image src={post.coverImage} alt="" fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <p className="font-mono-code text-xs text-muted-foreground">
                {formatDateShort(post.publishedAt)} · {post.readTimeMinutes} min read
              </p>
              <h3 className="mt-2 font-display text-lg font-medium leading-snug group-hover:text-primary transition-colors">
                {post.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
              <p className="mt-auto pt-4 text-xs font-medium text-muted-foreground">{post.authorName}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
