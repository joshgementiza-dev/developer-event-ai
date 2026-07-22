import { CategoryManager } from "@/components/admin/category-manager";
import { auth } from "@/lib/auth";
import { categories } from "@/lib/mock-data";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">
        Categories
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {categories.length} categories across the platform
      </p>

      <div className="mt-6">
        <CategoryManager categories={categories} />
      </div>
    </div>
  );
}
