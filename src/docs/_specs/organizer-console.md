# Spec: Organizer Console

**Routes:** `/organizer`, `/organizer/events`, `/organizer/events/new`, `/organizer/events/[id]/edit`, `/organizer/attendees`
**Access:** `role === "organizer"` or `"admin"` (`src/app/organizer/layout.tsx` redirects other roles to `/dashboard`)

## Auto-provisioned organizer profile
Every render of the organizer layout calls `getOrCreateOrganizerProfile(userId, name)` — so a user with `role: "organizer"` always has an `Organizer` record to own events under, even if they got that role by admin override rather than by going through the application flow. Slug collisions are disambiguated with a suffix.

## Overview (`/organizer`)
4 `StatCard`s (total events / published count / total attendees / revenue estimate) and a `RegistrationsChart` (Recharts grouped bar: registered vs. capacity per event, first 6 events). `EmptyState` with a "Create an event" link if the organizer has none yet.

## My events (`/organizer/events`)
Table of every event owned by this organizer (any status — unlike public listings, this is not filtered to `published`), with type, date, status badge, registered/capacity, price, and row actions (`EventRowActions`, client): publish/unpublish toggle (`draft` ↔ `published`), edit link, delete (confirms via `window.confirm`).

- **Actions** (`lib/actions/event-actions.ts`): `toggleEventStatusAction(id, status)`, `deleteEventAction(id)` — both check the requester either owns the event's `Organizer` record or is `role: "admin"`.

## Create event (`/organizer/events/new`) / Edit event (`/organizer/events/[id]/edit`)
Both routes render the same `EventForm` (client) — title, tagline, description, cover image URL, type/format/status selects, category checkboxes, start/end date, timezone, venue fields (shown only when format ≠ `virtual`) or virtual URL (shown only when format ≠ `in-person`), price, capacity, comma-separated tags.

- **Create action:** `createEventAction` — validates title + start date, builds a unique slug, creates the `Event` with `organizerId` set to the caller's `Organizer`, `registeredCount: 0`, empty `speakerIds`/`schedule`, `featured: false`; redirects to `/organizer/events`.
- **Edit action:** `updateEventAction` (bound to the event ID via `.bind(null, eventId)` before being passed to `useActionState`) — same field parsing, checks ownership before applying `Object.assign`, redirects to `/organizer/events`.
- Neither action lets an organizer attach speakers or build a schedule from the UI — those fields exist on `Event` and are shown on the detail page, but are only set via the seed data today.

## Attendees (`/organizer/attendees?eventId=...`)
`EventPicker` (client `Select`) to choose one of the organizer's events; table of attendees for that event, combining two sources: the seeded `attendeesByEvent[eventId]` mock rows and any real `tickets` purchased through the app for that event (deduped by ticket ID, real tickets resolved to a name/email/avatar via `getUserById`). Read-only — no per-attendee actions (no manual check-in, no removal) yet, despite `Ticket.status` including a `"checked-in"` value.

## Data model note
Organizer console pages query the raw `events` array filtered by `organizerId`, not `queryEvents()` — they intentionally need every status, not just `published`.
