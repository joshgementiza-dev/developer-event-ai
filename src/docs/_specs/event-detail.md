# Spec: Event Details

**Route:** `/events/[slug]` — `src/app/events/[slug]/page.tsx`
**Access:** Public (registration itself requires login)

## Purpose
Everything a prospective attendee needs to decide whether to register, plus the registration action itself.

## Key UI
- Full-bleed cover image with breadcrumb, type/category badges, title, tagline.
- **Main column:** description, tag chips, schedule (numbered timeline with per-item time/title/speaker chips), speaker cards (links to `/speakers/[slug]`), venue block (physical address or "virtual" notice), organizer card (links to `/organizers/[slug]`).
- **Sticky sidebar card:** price, favorite + share buttons, date/time/location rows, registered/capacity progress bar + "N left" count, `RegisterButton`.
- **"More like this"** — up to 3 other published events sharing a category.

## Data sources
`events.find(slug)` (404 via `notFound()` if missing — includes non-published events, e.g. a `completed` event's page still resolves, it's just excluded from `/events` listings). Related `categories`, `speakers`, `organizers` looked up by ID. `tickets` checked for the current session to determine `alreadyRegistered`.

## Actions / mutations
- **Register** — `RegisterButton` (client) → `registerForEvent(eventSlug, tier)` in `src/lib/actions/ticket-actions.ts`. Requires auth (redirects to `/login?callbackUrl=...` if not signed in); rejects if already registered or at capacity; on success, creates a `Ticket`, increments `event.registeredCount`, prepends a `NotificationItem`, revalidates this page + `/dashboard/tickets` + `/dashboard`.
- **Favorite** — same `FavoriteButton`/`toggleFavorite` as everywhere else.
- **Share** — `ShareButton` (client-only): copies the current URL via `navigator.clipboard`, shows a toast. No server involvement.

## Notes
`generateStaticParams` is defined (enumerates all event slugs) but the route still renders dynamically in practice because the root layout's `auth()` call makes the whole tree dynamic — see [architecture.md](../architecture.md#rendering-strategy).
