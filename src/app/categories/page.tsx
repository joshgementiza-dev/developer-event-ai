import type { Metadata } from "next";
import Link from "next/link";
import { getAllCategories } from "@/lib/db/data";
import { CategoryIcon } from "@/components/shared/category-icon";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse developer events by category.",
};

export default async function CategoriesPage() {
  const categories = await getAllCategories();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <p className="font-mono-code text-xs uppercase tracking-wider text-primary">Browse</p>
      <h1 className="mt-2 font-display text-3xl font-medium tracking-tight sm:text-4xl">All categories</h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">
        Every event on DevEvents is tagged into one of these tracks.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${c.slug}`}
            className="group flex items-start gap-4 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <CategoryIcon name={c.icon} className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-lg font-medium">{c.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{c.description}</p>
              <p className="mt-2 font-mono-code text-xs text-muted-foreground">
                {c.eventCount} event{c.eventCount === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
