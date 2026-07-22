# Spec: Categories

**Routes:** `/categories` (list), `/categories/[slug]` (detail) — `src/app/categories/`
**Access:** Public

## Purpose
Browse-by-topic entry points (AI & ML, Web Development, Cloud & DevOps, Mobile, Security, Data Engineering, Open Source, Career & Growth).

## List page
Grid of every category — icon (via `CategoryIcon`, string-keyed lucide map), name, description, live event count (`category.eventCount`, computed once at module load in `mock-data.ts` by counting `events` referencing that category ID — not recalculated per-request).

## Detail page
Header (icon, name, description) + a grid of that category's events, using `queryEvents({ category: [id] })` (so it inherits the same "published only" rule as the main listing) with `perPage: 100` (no pagination UI on this view — it's assumed category result sets stay small). `EmptyState` if none.

## Data sources
`categories` array; `queryEvents()`.

## Actions / mutations
None beyond the shared `FavoriteButton` on each `EventCard`.
