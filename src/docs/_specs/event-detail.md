# Spec: Event Detail

**Route:** `/events/[slug]` — `src/app/events/[slug]/page.tsx`
**Access:** Public (registration and favorites require login)

---

## Purpose

Everything a prospective attendee needs to evaluate and register for an event. Also the canonical page for check-in QR scanning (via the ticket confirmation page link).

---

## Layout

### Full-bleed Header
Cover image with breadcrumb, event type/category badges, title, and tagline overlaid.

### Main Column
- Long-form description
- Tag chips
- **Schedule** — numbered timeline. Each item: time, session title, speaker chip (name + avatar, links to `/speakers/[slug]`)
- **Speaker cards** — avatar, name, title/company, short bio; links to `/speakers/[slug]`
- **Venue block** — physical address and map link for `in-person`/`hybrid` events; "Virtual Event" notice with meeting URL for `virtual` events
- **Organizer card** — logo, name, description, links to `/organizers/[slug]`

### Sticky Sidebar Card
- Price display (free / paid with tier name)
- `FavoriteButton` and `ShareButton` inline
- Date / time / timezone row
- Location summary row
- Registered count / capacity progress bar with "N spots left" or "Full" label
- `RegisterButton` (client) — state-aware: shows Register, Already Registered, Waitlisted, Join Waitlist, or Full depending on current user + event state

### "More Like This"
Up to 3 other published events sharing a category, rendered as `EventCard`s.

---

## Data Sources

- `getEventBySlug(slug)` — resolves even non-published slugs (a completed event's page still renders; it's only excluded from the `/events` listing). Returns `notFound()` if no event matches.
- Related `categories`, `speakers`, `organizers` looked up by ID
- `getTicketForUser(userId, eventId)` — determines `alreadyRegistered` and `status`
- `isOnWaitlist(userId, eventId)` — determines waitlist state for the `RegisterButton`

---

## Actions / Mutations

### Register
**Component:** `RegisterButton` (client) → `registerForEvent(eventSlug, tier)`
**File:** `src/lib/actions/ticket-actions.ts`

- Requires auth — `RegisterButton` redirects to `/login?callbackUrl=...` if not signed in
- **Duplicate guard:** returns `{ error: "already-registered" }` if the user already holds a ticket for this event
- **Capacity check:** returns `{ error: "sold-out" }` if `registeredCount >= capacity`
- On success: creates a `Ticket`, increments `event.registeredCount`, prepends a "Ticket confirmed" `NotificationItem`, revalidates this page + `/dashboard/tickets` + `/dashboard`

### Waitlist
**Component:** `RegisterButton` (client) → `joinWaitlist(eventSlug)` / `leaveWaitlist(eventSlug)`
**File:** `src/lib/actions/ticket-actions.ts`

- Shown in place of "Register" when `registeredCount >= capacity` and user is not already on waitlist
- `joinWaitlist` returns `{ error: "already-waitlisted" }` if already on the list
- No automatic promotion when a spot opens — waitlist is manual currently

### Favorite
`FavoriteButton` → `toggleFavoriteAction` — see [developer-dashboard.md](./developer-dashboard.md)

### Share
`ShareButton` (client-only) — copies the current URL via `navigator.clipboard`, shows a toast. No server involvement.

### Calendar Export
`.ics` file download link. Generates an iCal file with event title, description, start/end time, and location. Client-side only via `Blob` + anchor download.

---

## Notes

- `generateStaticParams` is defined (enumerates all event slugs) but the route renders dynamically in practice because the root layout's `auth()` call makes the entire tree dynamic
- The `completed` event status makes no difference to this page — detail pages for past events are fully accessible
- Speaker/schedule data is seeded only; there is no UI for organizers to attach speakers or build a schedule
