import { events } from "@/lib/mock-data";
import type { Event, EventFormat, EventType } from "@/types";

export type EventSort = "date-asc" | "price-asc" | "price-desc" | "popularity";

export interface EventQueryParams {
  q?: string;
  category?: string[];
  type?: string[];
  format?: string[];
  price?: "all" | "free" | "paid";
  featured?: boolean;
  organizerId?: string;
  sort?: EventSort;
  page?: number;
  perPage?: number;
}

export function parseListParam(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(",") : value;
  return raw.split(",").filter(Boolean);
}

export function queryEvents(params: EventQueryParams) {
  const {
    q,
    category = [],
    type = [],
    format = [],
    price = "all",
    featured,
    organizerId,
    sort = "date-asc",
    page = 1,
    perPage = 9,
  } = params;

  let results: Event[] = events.filter((e) => e.status === "published");

  if (q) {
    const needle = q.toLowerCase();
    results = results.filter(
      (e) =>
        e.title.toLowerCase().includes(needle) ||
        e.tagline.toLowerCase().includes(needle) ||
        e.city?.toLowerCase().includes(needle) ||
        e.tags.some((t) => t.toLowerCase().includes(needle))
    );
  }

  if (category.length) {
    results = results.filter((e) => e.categoryIds.some((c) => category.includes(c)));
  }

  if (type.length) {
    results = results.filter((e) => type.includes(e.type as EventType));
  }

  if (format.length) {
    results = results.filter((e) => format.includes(e.format as EventFormat));
  }

  if (price === "free") {
    results = results.filter((e) => e.price === 0);
  } else if (price === "paid") {
    results = results.filter((e) => e.price > 0);
  }

  if (featured) {
    results = results.filter((e) => e.featured);
  }

  if (organizerId) {
    results = results.filter((e) => e.organizerId === organizerId);
  }

  results = [...results].sort((a, b) => {
    switch (sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "popularity":
        return b.registeredCount - a.registeredCount;
      case "date-asc":
      default:
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
    }
  });

  const total = results.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;
  const items = results.slice(start, start + perPage);

  return { items, total, totalPages, page: safePage };
}
