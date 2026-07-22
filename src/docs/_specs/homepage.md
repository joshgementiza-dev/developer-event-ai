# Spec: Homepage

**Route:** `/` — `src/app/page.tsx`
**Access:** Public

## Purpose
First-impression / discovery landing page. Establishes the brand, gives an immediate search entry point, and surfaces a curated slice of events, speakers, and organizers so a visitor doesn't have to go to `/events` to see what the platform contains.

## Sections (in order)
1. **Hero** (`components/home/hero.tsx` + `hero-search.tsx`) — live event count, headline, large search bar (submits to `/events?q=...`), stat row (event count / registered developers / cities).
2. **Categories grid** (`categories-grid.tsx`) — all categories with icon + event count, links to `/categories/[slug]`.
3. **Featured events** (`featured-events.tsx`) — events where `featured: true` and `status: "published"`, max 3.
4. **Upcoming events** (`upcoming-events.tsx`) — published + `isUpcoming()`, sorted soonest-first, max 6.
5. **Featured speakers** (`featured-speakers.tsx`) — first 6 speakers.
6. **Featured organizers** (`featured-organizers.tsx`) — first 3 organizers.
7. **Newsletter** (`newsletter.tsx`) — client-side only email capture; no backend, just a local "subscribed" state (no `NotificationItem`/list is created — see "Not implemented" below).

## Data sources
`events`, `categories`, `speakers`, `organizers` arrays from `mock-data.ts`, read directly in the Server Component. `favoriteEventIds` looked up for the current session (if any) and passed down so `EventCard`/`FavoriteButton` render the correct initial heart state.

## Actions / mutations
None on the page itself; `EventCard`s embed `FavoriteButton` which calls `toggleFavorite` (see [favorites spec in developer-dashboard.md](./developer-dashboard.md)).

## Not implemented
Newsletter signup is decorative only (no email is stored/sent) — flagged in the PRD's Homepage requirements but there's no `NewsletterSubscriber` entity or action backing it.
