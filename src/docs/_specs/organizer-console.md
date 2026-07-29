# Spec: Organizer Console

**Routes:** `/organizer`, `/organizer/events`, `/organizer/events/new`, `/organizer/events/[id]/edit`, `/organizer/attendees`
**Access:** `role === "organizer"` or `"admin"` — `src/middleware.ts` redirects other roles to `/dashboard`

---

## Auto-provisioned Organizer Profile

Every render of the organizer layout (`src/app/organizer/layout.tsx`) calls `getOrCreateOrganizerProfile(userId, name)`. This ensures every `role: "organizer"` user always has an `Organizer` record, even if they were promoted directly by an admin rather than through the application flow. Slug collisions are disambiguated with a numeric suffix.

---

## Overview (`/organizer`)

4 `StatCard`s:
- Total events (any status)
- Published events count
- Total attendees across all events
- Revenue estimate (sum of ticket price × registeredCount)

`RegistrationsChart` — Recharts grouped bar chart showing registered vs. capacity per event, first 6 events. Rendered as a client component.

`EmptyState` with "Create an event" link when the organizer has no events yet.

---

## My Events (`/organizer/events`)

Table of every event owned by this organizer — **all statuses** (draft, published, cancelled, completed). Unlike public listings this is not filtered to `published` only.

Columns: cover thumbnail, title, type, start date, status badge, registered/capacity, price, actions.

**`EventRowActions`** (client) per row:
- **Publish/Unpublish toggle** — `toggleEventStatusAction(id, targetStatus)` flips between `"draft"` and `"published"`
- **Edit** — link to `/organizer/events/[id]/edit`
- **Delete** — `deleteEventAction(id)` after a native `window.confirm`. Both actions verify the requester either owns the event's `Organizer` record or is `role: "admin"`.

**Actions** — `lib/actions/event-actions.ts`: `toggleEventStatusAction`, `deleteEventAction`

---

## Create Event (`/organizer/events/new`)

Renders `EventForm` (client) in create mode.

**`createEventAction`** — `lib/actions/event-actions.ts`
1. Validates title (required) and start date (required)
2. Builds a unique slug from the title (`slugify` + dedup suffix if needed)
3. Creates the `Event` with `organizerId` set to the caller's `Organizer`, `registeredCount: 0`, empty `speakerIds` / `schedule` arrays, `featured: false`
4. Redirects to `/organizer/events`

---

## Edit Event (`/organizer/events/[id]/edit`)

Same `EventForm` pre-populated with the existing event's data.

**`updateEventAction`** (bound to `eventId` via `.bind(null, eventId)` before being passed to `useActionState`) — `lib/actions/event-actions.ts`
1. Parses same field set as create
2. Checks ownership (`event.organizerId` matches caller's organizer, or caller is `role: "admin"`)
3. Applies changes via `Object.assign`
4. Redirects to `/organizer/events`

### Event Form Fields

| Field | Type | Notes |
|-------|------|-------|
| Title | text | Required |
| Tagline | text | Short subtitle |
| Description | textarea | Long-form markdown (stored as plain text; rendered as-is) |
| Cover image | URL | External image URL |
| Type | select | `conference \| workshop \| hackathon \| webinar \| meetup` |
| Format | select | `in-person \| virtual \| hybrid` |
| Status | select | `draft \| published \| cancelled \| completed` |
| Categories | checkbox group | Multi-select from existing categories |
| Start date | datetime-local | Required |
| End date | datetime-local | |
| Timezone | select | |
| Venue fields | text group | Shown only when format ≠ `virtual`: venue name, address, city |
| Virtual URL | URL | Shown only when format ≠ `in-person` |
| Price | number | 0 = free |
| Capacity | number | Total spots |
| Tags | comma-separated text | Split into string array on save |

**Not exposed in form:** speaker attachments, schedule sessions — those fields exist on `Event` and are shown on the public detail page, but are only set via seed data.

---

## Attendees (`/organizer/attendees?eventId=...`)

`EventPicker` (client `Select`) to choose one of the organizer's events. Defaults to the first event if `eventId` param is absent.

Table of attendees for the selected event, combining two sources:
- Seeded `attendeesByEvent[eventId]` mock rows
- Real `Ticket` records purchased through the app for that event, resolved to name/email/avatar via `getUserById`

Deduped by ticket ID. Each row: avatar, name, email, ticket tier, ticket code (mono), status badge.

**Check-in action:** `checkInTicket(ticketId)` — `lib/actions/ticket-actions.ts`. Sets `Ticket.status` to `"checked-in"`. A "Check in" button appears on each `confirmed` ticket row. Already-checked-in rows show a static `"checked-in"` badge.

---

## Data Model Note

Organizer console pages query events filtered by `organizerId` directly, bypassing `queryEvents()` — they intentionally need every status, not just `published`.
