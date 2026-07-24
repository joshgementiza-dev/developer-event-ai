import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getAllCategories } from "@/lib/db/data";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const categories = await getAllCategories();

  return (
    <div>
      <h1 className="font-display text-2xl font-medium tracking-tight">Categories</h1>
      <p className="mt-1 text-sm text-muted-foreground">{categories.length} categories across the platform</p>

      <div className="mt-6">
        <CategoryManager categories={categories} />
      </div>
    </div>
  );
}
