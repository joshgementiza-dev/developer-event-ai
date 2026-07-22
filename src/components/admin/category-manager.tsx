"use client";

import { useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import type { Category } from "@/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/shared/category-icon";
import { createCategoryAction, deleteCategoryAction } from "@/lib/actions/admin-actions";

const iconChoices = ["BrainCircuit", "Globe", "Cloud", "Smartphone", "ShieldCheck", "Database", "GitBranch", "TrendingUp"];

const initialState: { error?: string } = {};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const [state, formAction, isPending] = useActionState(createCategoryAction, initialState);
  const [deletingId, startDelete] = useTransition();
  const router = useRouter();

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
      <div className="space-y-2">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-primary">
                <CategoryIcon name={c.icon} className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.eventCount} events</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              disabled={deletingId}
              onClick={() =>
                startDelete(async () => {
                  const res = await deleteCategoryAction(c.id);
                  if ("error" in res) {
                    toast.error(res.error === "in-use" ? "Category has events — reassign them first." : "Couldn't delete.");
                  } else {
                    toast.success("Category deleted.");
                    router.refresh();
                  }
                })
              }
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      <form action={formAction} className="h-fit space-y-4 rounded-lg border border-border bg-card p-5">
        <p className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">New category</p>
        <div className="space-y-1.5">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required placeholder="Robotics" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" rows={2} placeholder="Short description" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="icon">Icon</Label>
          <select
            id="icon"
            name="icon"
            className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
            defaultValue="Globe"
          >
            {iconChoices.map((i) => (
              <option key={i} value={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        {state.error && <p className="text-sm text-destructive">{state.error}</p>}
        <Button type="submit" size="sm" disabled={isPending} className="w-full">
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
          Add category
        </Button>
      </form>
    </div>
  );
}
