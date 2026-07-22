# Spec: Developer Dashboard

**Routes:** `/dashboard`, `/dashboard/favorites`, `/dashboard/tickets`, `/dashboard/notifications`, `/dashboard/profile`, `/dashboard/organizer-application`
**Access:** Any authenticated user (`src/app/dashboard/layout.tsx` redirects to `/login` if no session)

## Layout
`DashboardShell` + `SidebarNav` (`components/dashboard/`). Sidebar items: Overview, Favorites, Tickets, Notifications (with an unread-count badge), Profile, and conditionally either "Apply as organizer" (`organizerStatus === "none"`) or "Application pending" (`organizerStatus === "pending"`) — hidden once approved/rejected.

## Overview (`/dashboard`)
Welcome header, 3 `StatCard`s (upcoming registered events / total tickets / favorites count), and a grid of the user's next 3 upcoming registered events (derived by joining `tickets` → `events`, filtered `isUpcoming()`, sorted soonest-first).

## Favorites (`/dashboard/favorites`)
All events in `favoriteEventIds[userId]`, rendered as `EventCard`s with `favorited` forced true. `EmptyState` with a "Browse events" link when empty.

- **Toggle action:** `toggleFavorite(eventId)` in `lib/actions/favorite-actions.ts`, used by every `FavoriteButton` across the app (event cards, event detail sidebar). Requires auth — `FavoriteButton` shows a "log in to save" toast + login link if called out logged out. Optimistically flips local state before the server call resolves; reverts on error.

## Tickets (`/dashboard/tickets`)
All of the user's tickets (any status), newest-first, each a `TicketRow` (client): event thumbnail/title/date/tier, ticket code (mono), status badge, and a cancel button (shown only for `confirmed`/`pending` tickets, not `cancelled`/`checked-in`).

- **Cancel action:** `cancelTicket(ticketId)` in `lib/actions/ticket-actions.ts` — confirms via `window.confirm`, sets ticket status to `cancelled`, decrements the event's `registeredCount`.
- Registration itself happens from the event detail page, not here — see [event-detail.md](./event-detail.md).

## Notifications (`/dashboard/notifications`)
List of `NotificationItem`s for the user, newest-first, unread ones visually distinct (left accent, filled icon badge, dot). Clicking an unread notification marks it read; a "Mark all as read" button appears when any are unread.

- **Actions:** `markNotificationRead(id)`, `markAllNotificationsRead()` in `lib/actions/notification-actions.ts`.
- Notifications are currently only ever created by the registration flow (`registerForEvent` prepends a "Ticket confirmed" notification) — there's no notification for favoriting, organizer approval, etc. yet, beyond what's seeded.

## Profile (`/dashboard/profile`)
Form (name, location, bio, GitHub/X/website) via `ProfileForm` (client, `useActionState`). Email is shown but disabled (not editable).

- **Action:** `updateProfileAction` in `lib/actions/profile-actions.ts` — mutates the matching `User` object in place.

## Organizer application (`/dashboard/organizer-application`)
Three states based on `session.user.organizerStatus`:
- `"none"` → `OrganizerApplicationForm` (a "why do you want to organize" textarea that isn't actually persisted anywhere — the action ignores its content) submits via `applyAsOrganizer`, setting `organizerStatus: "pending"`.
- `"pending"` → static "pending review" notice.
- `"approved"` → static "you're an approved organizer" notice (this page stays reachable, just becomes read-only; the sidebar link disappears once approved, but a direct visit still resolves).

Approval itself happens in the admin console — see [admin-console.md](./admin-console.md).
