import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { blogPosts } from "@/lib/mock-data";
import { formatDateLong } from "@/lib/format";

export async function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10">
      <Link href="/blog" className="text-sm text-muted-foreground hover:text-primary">
        ← Blog
      </Link>

      <h1 className="mt-4 font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
        {post.title}
      </h1>

      <div className="mt-5 flex items-center gap-3">
        <div className="relative h-10 w-10 overflow-hidden rounded-full">
          <Image src={post.authorImage} alt={post.authorName} fill sizes="40px" className="object-cover" />
        </div>
        <div>
          <p className="text-sm font-medium">{post.authorName}</p>
          <p className="font-mono-code text-xs text-muted-foreground">
            {formatDateLong(post.publishedAt)} · {post.readTimeMinutes} min read
          </p>
        </div>
      </div>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg">
        <Image src={post.coverImage} alt="" fill sizes="768px" className="object-cover" />
      </div>

      <div className="mt-8 text-[15px] leading-relaxed text-foreground/90 [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-medium [&_h2]:tracking-tight [&_h3]:mt-6 [&_h3]:mb-2 [&_h3]:font-semibold [&_p]:mb-4 [&_ul]:mb-4 [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_ul>li]:list-disc [&_ol]:mb-4 [&_ol]:space-y-1.5 [&_ol]:pl-5 [&_ol>li]:list-decimal [&_strong]:font-semibold [&_strong]:text-foreground [&_blockquote]:border-l-2 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      <div className="mt-8 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span key={tag} className="rounded-full border border-border px-2.5 py-1 font-mono-code text-xs text-muted-foreground">
            #{tag}
          </span>
        ))}
      </div>
    </article>
  );
}
