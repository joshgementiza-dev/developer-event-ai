import Link from "next/link";
import { getAllCategories } from "@/lib/db/data";
import { CategoryIcon } from "@/components/shared/category-icon";
import { SectionHeading } from "@/components/shared/section-heading";

export async function CategoriesGrid() {
  const categories = await getAllCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeading
        eyebrow="Browse"
        title="Find your track"
        description="Every category, one click from a curated list of events."
        action={{ href: "/categories", label: "All categories" }}
      />

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categories/${c.slug}`}
            className="group flex flex-col gap-3 rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/60"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <CategoryIcon name={c.icon} className="h-5 w-5" />
            </div>
            <div>
              <p className="font-medium leading-tight">{c.name}</p>
              <p className="mt-1 font-mono-code text-xs text-muted-foreground">
                {c.eventCount} event{c.eventCount === 1 ? "" : "s"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
