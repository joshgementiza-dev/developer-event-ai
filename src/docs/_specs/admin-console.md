# Spec: Admin Console

**Routes:** `/admin`, `/admin/users`, `/admin/events`, `/admin/organizers`, `/admin/categories`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]/edit`
**Access:** `role === "admin"` only — `src/middleware.ts` redirects everyone else to `/dashboard`

---

## Overview (`/admin`)

4 `StatCard`s:
- Total registered users
- Published events (of total events on the platform)
- Pending organizer approvals
- Category count

---

## Users (`/admin/users`)

Table of every `User` on the platform. Columns: avatar / name / email, `UserRoleSelect`, organizer-status badge, join date.

**`UserRoleSelect`** (client `Select`) — disabled on the currently-logged-in admin's own row (prevents self-demotion).

**`setUserRoleAction(userId, role)`** — `lib/actions/admin-actions.ts`
- Requires `role: "admin"` on the caller
- If a user is promoted directly to `"organizer"` here (bypassing the application flow), also force-sets `organizerStatus: "approved"` so both fields stay consistent
- If demoted back to `"developer"`, does not touch `organizerStatus` — the organizer record remains

---

## Events (`/admin/events`)

Platform-wide event table — every event from every organizer, any status. Includes an organizer-name column not shown in the organizer console.

Reuses `EventRowActions` from the organizer console (publish/unpublish, edit link, delete). Those actions already permit `role: "admin"` to act on events they don't own.

---

## Organizer Approval (`/admin/organizers`)

Two sections:

**Pending** — users with `organizerStatus: "pending"`. Each row: avatar, name, email, applied-at date, Approve and Reject buttons.

**History** — all users with `organizerStatus === "approved"` or `"rejected"`, with a status badge and date. Read-only.

**`approveOrganizerAction(userId)`** — `lib/actions/admin-actions.ts`
Sets `organizerStatus: "approved"` **and** `role: "organizer"` atomically. This is the canonical place these two fields are kept in sync.

**`rejectOrganizerAction(userId)`** — `lib/actions/admin-actions.ts`
Sets `organizerStatus: "rejected"` only. The user's `role` stays `"developer"`.

**Re-apply gap:** A rejected applicant has no UI path to re-apply — the dashboard sidebar link disappears on any non-`"none"` status. An admin can manually reset `organizerStatus` to `"none"` by promoting then demoting via the Users table workaround, but there is no dedicated "Reset application" action.

---

## Categories (`/admin/categories`)

**`CategoryManager`** (client): current category list with delete button per row, plus an "Add category" form.

Add form fields: name (required), description, icon (selected from a fixed dropdown of icon name strings — no live preview).

**`createCategoryAction`** — auto-generates a slug from the name, deduped with a suffix on collision.

**`deleteCategoryAction`** — refuses with `{ error: "in-use" }` if any event still references the category ID, preventing orphaned event→category references.

---

## Blog (`/admin/blog`)

Post management table. Columns: title (links to `/blog/[slug]` in a new tab), author name, tags (first 3), publish date, row actions.

**`BlogRowActions`** (client) per row:
- **Edit** — link to `/admin/blog/[id]/edit`
- **Delete** — calls `deleteBlogPostAction(postId)` after confirming; revalidates `/blog` and `/admin/blog`

"New post" button → `/admin/blog/new`.

### Create Post (`/admin/blog/new`)

Form fields:

| Field | Type | Required |
|-------|------|---------|
| Title | text | Yes |
| Excerpt | textarea | Yes |
| Content | textarea | Yes |
| Cover image | URL | Yes |
| Tags | comma-separated text | No |
| Read time | number (minutes) | No (defaults to 5) |
| Published date | date | Yes |

**`createBlogPostAction`** — `lib/actions/blog-actions.ts`
1. Requires `role: "admin"` on the caller
2. Validates all required fields
3. Auto-generates slug from title; appends a base-36 timestamp suffix on collision
4. Sets `authorId`, `authorName`, `authorImage` from the session user
5. Redirects to `/admin/blog` on success

### Edit Post (`/admin/blog/[id]/edit`)

Same form pre-populated with existing post data.

**`updateBlogPostAction(postId, ...)`** — `lib/actions/blog-actions.ts`
Parses and validates the same field set, applies changes, revalidates `/blog`, `/blog/[slug]`, and `/admin/blog`, then redirects to `/admin/blog`.

---

## Not Implemented

- No event moderation — no flag/report queue, no ability to suspend or hide a specific event without deleting it
- No user suspension/ban — role can be changed but there is no deactivated state
- No bulk actions on any table (users, events, categories)
- No audit log for admin actions
- Blog has no draft/published toggle — posts go live immediately on save; publish date is a manual date field only
