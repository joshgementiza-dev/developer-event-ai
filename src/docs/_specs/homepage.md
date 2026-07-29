# Spec: Homepage

**Route:** `/` — `src/app/page.tsx`
**Access:** Public

---

## Purpose

First-impression and discovery landing page. Establishes the brand ("terminal editorial" dark aesthetic), gives an immediate search entry point, and surfaces a curated slice of events, speakers, and organizers so a visitor gets value without going to `/events` first.

---

## Sections (in order)

### 1. Hero
**Component:** `components/home/hero.tsx` + `hero-search.tsx`

Live event count in the eyebrow label, large display headline, large search bar that submits to `/events?q=...`, and a stat row showing platform totals (event count / registered developers / cities). Fully server-rendered — no client JS on this section.

### 2. Categories Grid
**Component:** `components/home/categories-grid.tsx`

All categories rendered as icon + name + live event count cards. Each links to `/categories/[slug]`. Icon rendered via `CategoryIcon` (string-keyed lucide map — not a function reference, safe across server/client boundary).

### 3. Featured Events
**Component:** `components/home/featured-events.tsx`

Events where `featured: true` and `status: "published"`, max 3, rendered as `EventCard`s. Each card embeds a `FavoriteButton`.

### 4. Upcoming Events
**Component:** `components/home/upcoming-events.tsx`

Published events passing `isUpcoming()` (start date in the future), sorted soonest-first, max 6. Same `EventCard` + `FavoriteButton` composition.

### 5. Featured Speakers
**Component:** `components/home/featured-speakers.tsx`

First 6 speakers from the `speakers` array. Avatar, name, title/company. Links to `/speakers/[slug]`.

### 6. Featured Organizers
**Component:** `components/home/featured-organizers.tsx`

First 3 organizers. Logo, name, verified badge, event count. Links to `/organizers/[slug]`.

### 7. Newsletter CTA
**Component:** `components/home/newsletter.tsx`

Client component. Email input with a "Subscribe" button. Local `subscribed` state only — no server action, no stored subscriber. Purely decorative; no `NewsletterSubscriber` entity exists.

---

## Data Sources

All read in the root Server Component and passed as props:
- `getAllEvents()` (filtered for featured/upcoming in component)
- `getAllCategories()`
- `getAllSpeakers()`
- `getAllOrganizers()`
- `getFavoriteEventIds(userId)` — passed to each `EventCard` so `FavoriteButton` renders the correct initial heart state without a client fetch

---

## Actions / Mutations

None on the page itself. `FavoriteButton` inside each `EventCard` calls `toggleFavoriteAction` — see [developer-dashboard.md](./developer-dashboard.md).

---

## Not Implemented

- Newsletter email capture is decorative only (no backend, no stored subscribers)
- No personalized event recommendations based on session user interests
