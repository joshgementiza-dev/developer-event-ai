# DevEvents — Project Status & Roadmap

_Goal: polished portfolio/demo piece. Real data persistence (MongoDB), social OAuth, complete registration flow, and a working blog._

---

## What's Been Built

### Foundation
- Next.js 16 App Router project scaffolded with TypeScript, Tailwind CSS v4, shadcn/ui (Base UI backend), and Auth.js v5
- Single fixed dark theme — lime primary (`#d7fb3f`), near-black background (`#0a0b0d`), three font families (Fraunces display, Manrope body, JetBrains Mono metadata)
- All 31 routes server-rendered, zero client bundles on public pages

### Public Surface (all done)
- `/` — Hero, categories grid, featured events, upcoming events, featured speakers, featured organizers, newsletter CTA
- `/events` — Full filtering UI (search, category, type, format, price), sort, URL-state pagination via `queryEvents()`
- `/events/[slug]` — Full detail page: schedule, speakers, organizer card, register button, similar events
- `/categories`, `/categories/[slug]` — Category browse + filtered event listing
- `/speakers`, `/speakers/[slug]` — Speaker listing + profile with linked events
- `/organizers`, `/organizers/[slug]` — Organizer listing + profile with event table
- `/blog`, `/blog/[slug]` — Post listing + detail page (plain text only, no markdown rendering yet)

### Auth
- `/login` and `/register` with server actions via `useActionState`
- Credentials provider (email + password) against in-memory store
- JWT session carrying `id`, `role`, `organizerStatus`
- Google/GitHub buttons stubbed in UI — not yet active
- Demo accounts shown on login page with one-click copy

### Developer Dashboard (`/dashboard/*`)
- Overview with upcoming tickets and recent notifications
- Favorites list
- My Tickets with cancel action
- Notifications with mark-read actions
- Profile edit form
- Organizer application form

### Organizer Console (`/organizer/*`)
- Overview with 4 stat cards and a Recharts registrations chart
- Events table (all statuses, row actions: publish/unpublish/edit/delete)
- Create/Edit event form (full field set including venue vs. virtual toggle)
- Attendees table with event picker

### Admin Console (`/admin/*`)
- Overview stat cards
- Users table with role selector (can't demote self)
- Events table (platform-wide, all organizers)
- Organizer approval queue (Pending + History sections)
- Category manager (create with auto-slug, delete with in-use guard)

### Data Layer
- `src/lib/mock-data.ts` — single in-memory source of truth; resets on server restart
- `src/lib/mock-auth-store.ts` — in-memory password store layered on top
- Mongoose schemas pre-built in `src/lib/db/models/` — unused but ready
- `src/lib/db/connect.ts` — connection helper waiting for `MONGODB_URI`
- All mutations via Server Actions in `src/lib/actions/`

### Documentation
- `src/docs/` — PRD, architecture, design system, AI development guide
- `src/docs/_specs/` — 11 page/feature specs (homepage through admin console)
- `CLAUDE.md` — repo root guide for AI agents

### Bug Fixes Applied
| Issue | Fix |
|-------|-----|
| `MenuGroupContext is missing` — `DropdownMenuLabel` used `Menu.GroupLabel` outside a `Menu.Group` | Changed to a plain `<div>` |
| Organizer logo images not loading (SVG from DiceBear) | Added `unoptimized` to all 4 organizer `<Image>` usages |
| `[auth][error] UntrustedHost` on login | Added `trustHost: true` to Auth.js config |
| Base UI `nativeButton` warning on sign-out button | Added `nativeButton` prop to sign-out `DropdownMenuItem` |
| Icon components passed Server→Client boundary (runtime crash) | Sidebar nav uses string icon names resolved via `iconMap` |
| `asChild` not recognized (Radix pattern used instead of Base UI) | Replaced all with `render` prop pattern |
| `delayDuration` on TooltipProvider (Base UI uses `delay`) | Fixed prop name |
| `startTransition` with async non-void server actions | Wrapped in `async () => { await fn(); }` |
| Select `onValueChange` null guard missing | Added `v && ...` guards throughout |

---

## Roadmap to Completion

### Phase 1 — Bug fixes & polish (do first, unblocks everything)

- [ ] **Re-enable middleware route protection** — `src/middleware.ts` has the auth + role-guard logic commented out. Uncomment it so `/dashboard`, `/organizer`, `/admin` actually redirect unauthenticated/unauthorized users instead of relying solely on per-layout checks.
- [ ] **Organizer re-application flow** — after rejection, `organizerStatus` stays `"rejected"` and the sidebar shows nothing. Add a "Re-apply" option or reset path in the admin console (`admin-actions.ts`).
- [ ] **Blog markdown rendering** — `/blog/[slug]` renders `post.content` as plain text. Install `react-markdown` (or `next-mdx-remote`) and render it properly.
- [ ] **Event registration duplicate guard** — `registerForEvent` doesn't check if the user already holds a ticket; let them register twice. Add a check at the top of the action.
- [ ] **Ticket cancel confirmation** — currently fires immediately; should show a confirm dialog before calling `cancelTicket`.

### Phase 2 — MongoDB integration (persistence)

- [ ] **Set `MONGODB_URI` in `.env.local`** — point at a local or Atlas cluster.
- [ ] **Call `connectToDatabase()` in Server Actions** — import and call at the top of each action file.
- [ ] **Swap mock-data reads for Mongoose queries** — replace array lookups in each Server Action with the matching model query. The Mongoose schemas in `src/lib/db/models/` already match the `src/types/index.ts` shapes:
  - `src/lib/actions/event-actions.ts` → `Event` model
  - `src/lib/actions/ticket-actions.ts` → `Ticket` + `Event` models
  - `src/lib/actions/favorite-actions.ts` → `Favorite` model
  - `src/lib/actions/notification-actions.ts` → `Notification` model
  - `src/lib/actions/profile-actions.ts` → `User` model
  - `src/lib/actions/organizer-actions.ts` → `Organizer` + `User` models
  - `src/lib/actions/admin-actions.ts` → `User` + `Organizer` + `Category` models
  - `src/lib/mock-auth-store.ts` → `User` model (swap `findUserByEmail` + `registerUser`)
- [ ] **Seed the database** — write a one-time seed script (or Next.js route handler at `/api/seed`) that inserts the existing `mock-data.ts` arrays into MongoDB.
- [ ] **Remove `mock-data.ts` imports** from page/layout files once the swap is done.

### Phase 3 — OAuth (Google + GitHub)

- [ ] **Create OAuth apps**:
  - Google: [console.cloud.google.com](https://console.cloud.google.com) → Credentials → OAuth 2.0 Client → redirect URI `http://localhost:3000/api/auth/callback/google`
  - GitHub: Settings → Developer settings → OAuth Apps → redirect URI `http://localhost:3000/api/auth/callback/github`
- [ ] **Add env vars to `.env.local`**:
  ```
  AUTH_GOOGLE_ID=...
  AUTH_GOOGLE_SECRET=...
  AUTH_GITHUB_ID=...
  AUTH_GITHUB_SECRET=...
  ```
- [ ] **Uncomment providers in `src/lib/auth.ts`** — the Google and GitHub provider lines are already there, just commented out. Also add the imports for `Google` and `GitHub` from `next-auth/providers`.
- [ ] **Handle OAuth user creation** — add a `signIn` callback in `auth.ts` that upserts the User record in MongoDB (OAuth users won't go through `registerUser`).
- [ ] **Remove "not configured" toast** from `src/components/auth/oauth-buttons.tsx` once the providers are live.

### Phase 4 — Event registration flow

- [ ] **Ticket confirmation page** — after registering, redirect to `/dashboard/tickets/[id]` showing a confirmation with event details and a printable ticket stub.
- [ ] **QR code on ticket** — add a QR code (use `qrcode.react`) encoding the ticket ID for check-in scanning.
- [ ] **Calendar export** — `.ics` file download on the event detail page and on the ticket confirmation page (use the `ics` npm package).
- [ ] **Organizer check-in** — add a "Check in" action on `/organizer/attendees` that sets `Ticket.status = "checked-in"`. Currently the status exists in the type but there's no UI or action for it.
- [ ] **Waitlist** — when `registeredCount >= capacity`, show "Join waitlist" instead of "Register". Track waitlisted users in a new `waitlist` array on the `Event` model.

### Phase 5 — Blog authoring

- [ ] **Blog admin page** — add `/admin/blog` with a post list table and create/edit links.
- [ ] **Blog post form** — title, slug (auto-generated), excerpt, cover image URL, content (textarea), published toggle. Wire to a new `createBlogPostAction` / `updateBlogPostAction`.
- [ ] **Markdown editor** — optionally replace the plain textarea with a simple markdown editor (e.g. `@uiw/react-md-editor`) for richer authoring.
- [ ] **Author field** — add `authorId` to `BlogPost`, resolve to the logged-in admin's User on creation, display on the post detail page.

### Phase 6 — Production deployment

- [ ] **Environment variables** — copy all `.env.local` values to your hosting provider (Vercel recommended for Next.js). Add `AUTH_URL=https://your-domain.com`.
- [ ] **Remove `trustHost: true`** from `auth.ts` — replace it with the explicit `AUTH_URL` env var, which is the production-safe equivalent.
- [ ] **MongoDB Atlas** — upgrade from a local instance to Atlas for a hosted cluster; update `MONGODB_URI`.
- [ ] **OAuth redirect URIs** — update Google and GitHub app settings to include the production domain.
- [ ] **Image domains** — if you switch from DiceBear/Unsplash placeholder images to real uploads, add the storage domain to `next.config.ts` remotePatterns (or wire up Cloudinary / S3).
- [ ] **Rate limiting** — add basic rate limiting on the `/api/auth` route and on registration/login Server Actions to prevent brute-force.

---

## Priority Order (for portfolio)

1. Phase 1 (bugs) — especially middleware protection and blog markdown
2. Phase 2 (MongoDB) — makes the demo feel real
3. Phase 3 (OAuth) — one-click login impresses reviewers
4. Phase 4 (registration flow) — ticket confirmation + QR code is a visual wow moment
5. Phase 5 (blog) — lower priority, but authoring shows full CRUD
6. Phase 6 (deployment) — ship to a public URL so reviewers can actually try it
