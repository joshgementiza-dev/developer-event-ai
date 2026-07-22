# Spec: Organizers (public directory)

**Routes:** `/organizers` (list), `/organizers/[slug]` (detail) — `src/app/organizers/`
**Access:** Public

For the authenticated organizer's own management console (create/edit events, attendees, analytics), see [organizer-console.md](./organizer-console.md) — this spec is the public-facing directory only.

## List page
Card grid: logo, name, verified badge (`BadgeCheck`, shown when `organizer.verified`), description, event count + location. A "Become an organizer" button linking to `/register?role=organizer`.

## Detail page
Header (logo, name, verified badge, description, location, website link, "member since" date) + a grid of that organizer's events via `queryEvents({ organizerId })` — so, like the category pages, this only shows `published` events, not the organizer's drafts.

## Data sources
`organizers` array. `organizer.eventIds` is derived at module load from `events[].organizerId`, same pattern as speakers.

## Relationship to accounts
An `Organizer` record is a separate entity from a `User` — connected via `Organizer.ownerId`. Not every seeded `Organizer` has an owning `User` (some are pure directory/seed data); conversely every `role: "organizer"` user gets one auto-created on first visit to `/organizer` if they don't already have one (`getOrCreateOrganizerProfile`, see [organizer-console.md](./organizer-console.md)).

## Actions / mutations
None on these pages beyond the shared `FavoriteButton` on event cards.
