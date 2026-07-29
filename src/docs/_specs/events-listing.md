# Spec: Events Listing

**Route:** `/events` — `src/app/events/page.tsx`
**Access:** Public

---

## Purpose

The main discovery and search surface — search, filter, sort, and paginate through every published event on the platform.

---

## URL as State

Every filter is a URL query param, read server-side on each render. No client-side-only filter state.

| Param | Type | Description |
|-------|------|-------------|
| `q` | string | Free-text search against title / tagline / city / tags |
| `category` | comma-separated IDs | Filter by one or more categories |
| `type` | comma-separated | `conference \| workshop \| hackathon \| webinar \| meetup` |
| `format` | comma-separated | `in-person \| virtual \| hybrid` |
| `price` | string | `all \| free \| paid` |
| `featured` | `"true"` | Restrict to featured events only (used by homepage "View all featured" link) |
| `sort` | string | `date-asc \| popularity \| price-asc \| price-desc` |
| `page` | number | 1-indexed page number |

All filtering, sorting, and pagination logic is centralized in `src/lib/query-events.ts` (`queryEvents`). Do not re-filter the `events` array ad hoc — extend `queryEvents` instead.

---

## Key Components

**`EventToolbar`** (client)
Search input + sort `Select` + mobile filter `Sheet` trigger. Updates URL params via `router.push`.

**`EventFilters`** (client)
Sidebar with category checkboxes, type checkboxes, format checkboxes, and price radio-style options. A "Clear filters" button resets all params. Drives URL state only — no internal source-of-truth.

**`EventCard`**
Server-renderable card with cover image, category badge, type/format chips, date, title, organizer, price, registered/capacity. Embeds `FavoriteButton`.

**`ResultsPagination`**
Numbered pager with ellipsis collapsing. Preserves all other query params when changing page.

**`EmptyState`**
Shown when `queryEvents` returns an empty result set for the current filters.

---

## Data Sources

- `queryEvents(params)` — base filter is `status === "published"` only; drafts, cancelled, and completed events never appear
- `getAllCategories()` — populates the filter sidebar checkbox list
- `getFavoriteEventIds(userId)` — hydrates each card's `FavoriteButton` initial state for the current session

---

## Actions / Mutations

None directly on this page. `FavoriteButton` within each `EventCard` calls `toggleFavoriteAction` — see [developer-dashboard.md](./developer-dashboard.md).
