"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type { Category } from "@/types";
import { parseListParam } from "@/lib/event-query-params";

const typeOptions = [
  { value: "conference", label: "Conference" },
  { value: "workshop", label: "Workshop" },
  { value: "hackathon", label: "Hackathon" },
  { value: "webinar", label: "Webinar" },
  { value: "meetup", label: "Meetup" },
];

const formatOptions = [
  { value: "in-person", label: "In-person" },
  { value: "virtual", label: "Virtual" },
  { value: "hybrid", label: "Hybrid" },
];

const priceOptions = [
  { value: "all", label: "All prices" },
  { value: "free", label: "Free" },
  { value: "paid", label: "Paid" },
];

export function EventFilters({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedCategories = parseListParam(searchParams.get("category") ?? undefined);
  const selectedTypes = parseListParam(searchParams.get("type") ?? undefined);
  const selectedFormats = parseListParam(searchParams.get("format") ?? undefined);
  const price = searchParams.get("price") ?? "all";

  const activeCount =
    selectedCategories.length + selectedTypes.length + selectedFormats.length + (price !== "all" ? 1 : 0);

  function pushParams(mutate: (params: URLSearchParams) => void) {
    const params = new URLSearchParams(searchParams.toString());
    mutate(params);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  function toggleListParam(key: string, value: string, current: string[]) {
    pushParams((params) => {
      const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
      if (next.length) params.set(key, next.join(","));
      else params.delete(key);
    });
  }

  function setPrice(value: string) {
    pushParams((params) => {
      if (value === "all") params.delete("price");
      else params.set("price", value);
    });
  }

  function clearAll() {
    const params = new URLSearchParams(searchParams.toString());
    const q = params.get("q");
    router.push(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname);
  }

  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-medium">Filters</h3>
        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={clearAll} className="h-7 gap-1 px-2 text-xs text-muted-foreground">
            <X className="h-3.5 w-3.5" /> Clear ({activeCount})
          </Button>
        )}
      </div>

      <fieldset>
        <legend className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">Category</legend>
        <div className="mt-3 space-y-2.5 max-h-56 overflow-y-auto pr-1">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center gap-2.5">
              <Checkbox
                id={`cat-${c.id}`}
                checked={selectedCategories.includes(c.id)}
                onCheckedChange={() => toggleListParam("category", c.id, selectedCategories)}
              />
              <Label htmlFor={`cat-${c.id}`} className="flex-1 cursor-pointer text-sm font-normal">
                {c.name}
              </Label>
              <span className="font-mono-code text-xs text-muted-foreground">{c.eventCount}</span>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">Event type</legend>
        <div className="mt-3 space-y-2.5">
          {typeOptions.map((t) => (
            <div key={t.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`type-${t.value}`}
                checked={selectedTypes.includes(t.value)}
                onCheckedChange={() => toggleListParam("type", t.value, selectedTypes)}
              />
              <Label htmlFor={`type-${t.value}`} className="cursor-pointer text-sm font-normal">
                {t.label}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">Format</legend>
        <div className="mt-3 space-y-2.5">
          {formatOptions.map((f) => (
            <div key={f.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`format-${f.value}`}
                checked={selectedFormats.includes(f.value)}
                onCheckedChange={() => toggleListParam("format", f.value, selectedFormats)}
              />
              <Label htmlFor={`format-${f.value}`} className="cursor-pointer text-sm font-normal">
                {f.label}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-mono-code text-xs uppercase tracking-wider text-muted-foreground">Price</legend>
        <div className="mt-3 space-y-2.5">
          {priceOptions.map((p) => (
            <div key={p.value} className="flex items-center gap-2.5">
              <Checkbox
                id={`price-${p.value}`}
                checked={price === p.value}
                onCheckedChange={() => setPrice(p.value)}
              />
              <Label htmlFor={`price-${p.value}`} className="cursor-pointer text-sm font-normal">
                {p.label}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
