export type EventSort = "date-asc" | "price-asc" | "price-desc" | "popularity";

export function parseListParam(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(",") : value;
  return raw.split(",").filter(Boolean);
}
