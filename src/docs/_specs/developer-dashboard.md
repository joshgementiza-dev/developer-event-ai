# Spec: Developer Dashboard

**Routes:** `/dashboard`, `/dashboard/favorites`, `/dashboard/tickets`, `/dashboard/tickets/[id]`, `/dashboard/notifications`, `/dashboard/profile`, `/dashboard/organizer-application`
**Access:** Any authenticated user — `src/middleware.ts` redirects to `/login?callbackUrl=...` if no session

---

## Layout

`DashboardShell` wraps all routes. `SidebarNav` (`components/dashboard/sidebar-nav.tsx`) renders navigation items via a string-keyed `iconMap` (icons are resolved client-side from names passed as strings from the server layout — not function references, which can't cross the server/client boundary).

Sidebar items:
- Overview
- Favorites
- Tickets (with unread count badge)
- Notifications (with unread count badge)
- Profile
- **Conditional organizer links** — shown based on `organizerStatus`:
  - `"none"` → "Apply as organizer"
  - `"pending"` → "Application pending" (non-clickable)
  - `"approved"` or `"rejected"` → hidden (user either has the organizer sidebar or has no pending path)

---

## Overview (`/dashboard`)

Welcome header, 3 `StatCard`s:
- Upcoming registered events count
- Total tickets held (any status)
- Favorites count

Grid of the user's next 3 upcoming confirmed tickets — joined from `tickets` → `events`, filtered by `isUpcoming()`, sorted soonest-first.

---

## Favorites (`/dashboard/favorites`)

All events in the user's favorites list, rendered as `EventCard`s with `favorited` forced true. `EmptyState` with "Browse events" link when the list is empty.

**`toggleFavoriteAction(eventId)`** — `lib/actions/favorite-actions.ts`
- Used by every `FavoriteButton` across the app (event cards, event detail sidebar)
- Requires auth — if called unauthenticated, `FavoriteButton` shows a "log in to save" toast with a login link instead of calling the action
- Optimistically flips local state before the server resolves; reverts on error

---

## Tickets (`/dashboard/tickets`)

All of the user's tickets (any status), newest-first. Each rendered as a `TicketRow` (client):
- Event thumbnail, title, date, tier name
- Ticket code in `font-mono-code`
- Status badge (`confirmed` / `pending` / `cancelled` / `checked-in`)
- Cancel button — shown only for `confirmed`/`pending` tickets

**`cancelTicket(ticketId)`** — `lib/actions/ticket-actions.ts`
- Fires after a native `window.confirm("Cancel your ticket for '${event.title}'?")` dialog
- Sets ticket `status` to `"cancelled"`, decrements `event.registeredCount`
- Revalidates `/dashboard/tickets` and the event detail page

Registration happens from the event detail page, not here — see [event-detail.md](./event-detail.md).

---

## Ticket Detail (`/dashboard/tickets/[id]`)

Full ticket confirmation view for a single ticket. Displays:
- Event cover image, title, date/time, location, organizer
- Ticket tier, ticket code (mono), status badge
- **QR code** — rendered by `TicketQrCode` (`components/dashboard/ticket-qr-code.tsx`), encodes the ticket ID for organizer check-in scanning
- "Add to calendar" iCal export link

Resolves `notFound()` if the ticket doesn't belong to the current user.

---

## Notifications (`/dashboard/notifications`)

List of `NotificationItem`s for the user, newest-first. Unread notifications are visually distinct: left accent border, filled icon badge, dot indicator.

Clicking an unread notification marks it read. A "Mark all as read" button appears at the top when any are unread.

**Actions** — `lib/actions/notification-actions.ts`:
- `markNotificationReadAction(id)` — marks a single notification read
- `markAllNotificationsReadAction()` — bulk marks all unread as read

Notifications are currently created only by the registration flow (`registerForEvent` prepends a "Ticket confirmed" notification). No notifications for: favoriting, organizer approval/rejection, waitlist promotion.

---

## Profile (`/dashboard/profile`)

**Component:** `ProfileForm` (client, `useActionState`)

Editable fields: name, location, bio, GitHub URL, X (Twitter) URL, website URL. Email is shown but disabled — not editable.

**`updateProfileAction`** — `lib/actions/profile-actions.ts`
Mutates the matching `User` object in place. Revalidates `/dashboard/profile`.

---

## Organizer Application (`/dashboard/organizer-application`)

Three states based on `session.user.organizerStatus`:

**`"none"`** — `OrganizerApplicationForm`: a textarea asking "why do you want to organize." The field is present in the UI but the content is not persisted (the action ignores it). Submitting calls `applyAsOrganizer`, which sets `organizerStatus: "pending"` and revalidates the session.

**`"pending"`** — Static "application under review" notice. No actions available.

**`"approved"`** — Static "you're an approved organizer" notice. This page remains accessible via direct URL even though the sidebar link disappears; it's read-only.

**`"rejected"`** — No dedicated re-apply path. The sidebar link disappears (same condition as `"approved"`). A rejected applicant cannot re-apply without an admin manually resetting their `organizerStatus` to `"none"` — there is no UI action for this today.

Approval and rejection happen in the admin console — see [admin-console.md](./admin-console.md).
