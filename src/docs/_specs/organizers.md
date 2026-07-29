# Spec: Organizers (Public Directory)

**Routes:** `/organizers` (list), `/organizers/[slug]` (detail)
**Access:** Public

For the authenticated organizer's management console (create/edit events, attendees, stats), see [organizer-console.md](./organizer-console.md). This spec covers the public-facing directory only.

---

## Purpose

Public discovery of the communities and companies organizing events on the platform. Entry point for prospective organizers ("Become an organizer" CTA).

---

## List Page (`/organizers`)

Card grid. Each card: logo image (`unoptimized` prop on `<Image>` for DiceBear SVG URLs), name, verified badge (`BadgeCheck` icon shown when `organizer.verified`), short description, event count, location. Links to `/organizers/[slug]`.

"Become an organizer" button in the page header links to `/register?role=organizer`.

---

## Detail Page (`/organizers/[slug]`)

### Profile Header
Logo, name, verified badge, description, location, website link, "Member since" date.

### Events by This Organizer
Grid of this organizer's events via `queryEvents({ organizerId: organizer.id })`. Inherits the `status === "published"` base filter — **does not show the organizer's drafts** to public visitors (unlike the organizer console's own events table, which shows all statuses).

`EmptyState` if the organizer has no published events.

Returns `notFound()` if no organizer matches the slug.

---

## Data Sources

- `getAllOrganizers()` — full organizer list
- `organizer.eventIds` — derived at module load from `events[].organizerId`, same backfill pattern as `Speaker.eventIds`
- `queryEvents({ organizerId })` — on detail pages

---

## Relationship to User Accounts

An `Organizer` record is a separate entity from a `User`, connected via `Organizer.ownerId`. Not every seeded `Organizer` has an owning `User` (some are pure directory/seed data). Conversely, every `role: "organizer"` user gets an `Organizer` auto-created on their first visit to `/organizer` if one doesn't already exist (`getOrCreateOrganizerProfile` in the organizer layout) — see [organizer-console.md](./organizer-console.md).

---

## Actions / Mutations

None beyond the shared `FavoriteButton` on each `EventCard`.
