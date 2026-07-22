# Spec: Events Listing

**Route:** `/events` — `src/app/events/page.tsx`
**Access:** Public

## Purpose
The main discovery/search surface for events — search, filter, sort, and page through every published event.

## URL as state
Every filter is a query param, read server-side on each render (no client-side-only filter state):
- `q` — free text, matched against title/tagline/city/tags
- `category` — comma-separated category IDs
- `type` — comma-separated event types (`conference | workshop | hackathon | webinar | meetup`)
- `format` — comma-separated (`in-person | virtual | hybrid`)
- `price` — `all | free | paid`
- `featured` — `"true"` to restrict to featured events (used by the homepage's "View all featured" link)
- `sort` — `date-asc | popularity | price-asc | price-desc`
- `page` — 1-indexed

All filtering/sorting/pagination logic lives in `src/lib/query-events.ts` (`queryEvents`), not in the page component.

## Key UI
- `EventToolbar` (client) — search input + sort `Select` + mobile filter `Sheet` trigger.
- `EventFilters` (client) — category/type/format checkboxes, price radio-style checkboxes, "Clear" button; updates the URL via `router.push`, doesn't hold its own source-of-truth state.
- Results grid of `EventCard`.
- `ResultsPagination` — numbered pager with ellipsis collapsing, preserves all other query params when changing page.
- `EmptyState` when the filtered result set is empty.

## Data sources
`queryEvents()` over the `events` array (base filter: `status === "published"` only — drafts/cancelled/completed never appear here). `categories` for the filter sidebar. `favoriteEventIds` for the current session to hydrate each card's heart state.

## Actions / mutations
None directly; `EventCard`'s `FavoriteButton` calls `toggleFavorite` (see [developer-dashboard.md](./developer-dashboard.md)).
