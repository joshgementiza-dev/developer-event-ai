# Spec: Categories

**Routes:** `/categories` (list), `/categories/[slug]` (detail)
**Access:** Public

---

## Purpose

Browse-by-topic entry points for the event catalog. Current categories: AI & ML, Web Development, Cloud & DevOps, Mobile, Security, Data Engineering, Open Source, Career & Growth.

---

## List Page (`/categories`)

Grid of every category. Each card: icon (via `CategoryIcon`, resolved from a string-keyed lucide map — safe across server/client boundary), name, description, and live event count.

Event count (`category.eventCount`) is computed once at module load in `mock-data.ts` by counting `events` referencing that category ID. It is not recalculated per-request. After MongoDB migration, this becomes a real-time aggregation query.

---

## Detail Page (`/categories/[slug]`)

Header: category icon, name, description.

Event grid: results from `queryEvents({ category: [category.id] })` with `perPage: 100` (no pagination UI — category result sets are assumed to stay small). Inherits the same `status === "published"` base filter as the main events listing. `EmptyState` shown if no events match.

Returns `notFound()` if no category matches the slug.

---

## Data Sources

- `getAllCategories()` — full category list
- `queryEvents({ category })` — on detail pages; uses the centralized filter/sort function, not ad hoc array filtering

---

## Actions / Mutations

None beyond the shared `FavoriteButton` on each `EventCard`.

---

## Category Management

Categories are created and deleted by admins — see [admin-console.md](./admin-console.md#categories-admincategories). Events must have their category references removed before a category can be deleted (enforced by `deleteCategoryAction`'s in-use guard).
