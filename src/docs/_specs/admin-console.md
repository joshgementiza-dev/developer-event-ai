# Spec: Admin Console

**Routes:** `/admin`, `/admin/users`, `/admin/events`, `/admin/organizers`, `/admin/categories`
**Access:** `role === "admin"` only (`src/app/admin/layout.tsx` redirects everyone else to `/dashboard`)

## Overview (`/admin`)
4 `StatCard`s: total users, published events (of total), pending organizer approvals, category count.

## Users (`/admin/users`)
Table of every `User` — avatar/name/email, a `UserRoleSelect` (client `Select`, disabled for the currently-logged-in admin's own row so they can't demote themselves), organizer-status badge, join date.

- **Action:** `setUserRoleAction(userId, role)` in `lib/actions/admin-actions.ts` — admin-only; if promoted directly to `"organizer"` here (bypassing the application flow), also force-sets `organizerStatus: "approved"` so the two fields stay consistent.

## Events (`/admin/events`)
Table of every event platform-wide (any organizer, any status), with an organizer-name column. Reuses the same `EventRowActions` component as the organizer console (publish/unpublish, edit, delete) — those actions already permit `role: "admin"` to act on events they don't own.

## Organizer approval (`/admin/organizers`)
Two sections: **Pending** (users with `organizerStatus: "pending"`, each with Approve/Reject buttons) and **History** (everyone already `approved` or `rejected`, with a status badge and date, read-only).

- **Actions** (`lib/actions/admin-actions.ts`): `approveOrganizerAction(userId)` sets `organizerStatus: "approved"` **and** `role: "organizer"` in one call (this is the one place those two fields are kept in sync); `rejectOrganizerAction(userId)` sets `organizerStatus: "rejected"` only (role untouched — a rejected applicant stays `role: "developer"`).
- Rejected applicants have no way to re-apply through the current UI (the dashboard sidebar only offers "Apply as organizer" when status is `"none"`) — re-applying today requires an admin manually resetting the status, which has no dedicated action yet.

## Categories (`/admin/categories`)
`CategoryManager` (client): list of existing categories with a delete button, plus an "add category" form (name, description, icon — picked from a fixed dropdown of icon names, not a live preview).

- **Actions** (`lib/actions/admin-actions.ts`): `createCategoryAction` (name required, slug auto-generated/deduped); `deleteCategoryAction` — refuses (`{ error: "in-use" }`) if any event still references the category, so categories can't be deleted out from under existing events.

## Not implemented
No event moderation reason/audit log, no user suspension/ban, no "Reports" view despite the PRD listing Reports under the Admin dashboard functional requirements.
