# Architecture

How DevEvents is put together, and why. For conventions to follow when writing new code, see [ai-development-guide.md](./ai-development-guide.md). For visual/token decisions, see [design-system.md](./design-system.md).

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack, React 19) |
| Language | TypeScript, strict mode |
| Styling | Tailwind CSS v4 (CSS-based `@theme`, no `tailwind.config.js`) |
| UI primitives | shadcn/ui, `"base-nova"` style → built on `@base-ui/react`, **not** Radix |
| Auth | Auth.js v5 (`next-auth@beta`), JWT sessions, Credentials provider |
| Data (current) | In-memory mock arrays, `src/lib/mock-data.ts` |
| Data (planned) | MongoDB via Mongoose — schemas already exist, unused |
| Charts | Recharts (organizer analytics) |
| Icons | lucide-react, plus a few hand-written SVGs for brand logos it doesn't ship |

## Folder structure

```
src/
  app/                    routes (App Router) — see "Route structure" below
  components/
    ui/                   shadcn primitives (Base UI wrappers) — treat as generated, edit sparingly
    layout/                navbar, mobile nav, footer, nav search
    home/                  homepage sections (hero, featured/upcoming events, speakers, organizers, newsletter)
    events/                event card, filters, toolbar, favorite/register/share buttons
    dashboard/             shared dashboard shell + sidebar nav, stat card, ticket row, notification list, profile/organizer-application forms
    organizer/             event create/edit form, event row actions, attendee event picker, registrations chart
    admin/                 category manager, organizer approval actions, user role select
    auth/                  login/register forms, OAuth buttons, demo account panel, split auth-page shell
    shared/                cross-cutting: empty state, section heading, pagination, category icon, brand icons
  lib/
    mock-data.ts           the database, for now (see below)
    mock-auth-store.ts      password store layered on mock-data users
    auth.ts                 Auth.js config
    query-events.ts          event search/filter/sort/paginate — the one place that logic lives
    format.ts                date/price/number formatting helpers
    utils.ts                 `cn()` (clsx + tailwind-merge)
    actions/                 all Server Actions ("use server"), one file per domain
    db/
      connect.ts              Mongoose connection helper (unused until MONGODB_URI is set)
      models/                  Mongoose schemas mirroring src/types — unused until wired in
  types/
    index.ts                  domain types (Event, User, Category, Speaker, Organizer, Ticket, BlogPost, NotificationItem, Attendee)
    next-auth.d.ts             session/JWT module augmentation
  middleware.ts               route protection for /dashboard, /organizer, /admin
  docs/                       you are here
```

## The data layer

There is no database connection in the running app. `src/lib/mock-data.ts` defines and seeds every entity as a plain array (`events`, `categories`, `speakers`, `organizers`, `users`, `tickets`, `favoriteEventIds`, `notifications`, `attendeesByEvent`, `blogPosts`) plus lookup helpers (`getEventBySlug`, `getCategoryBySlug`, `getUserById`, `getOrganizerByOwnerId`, `getOrCreateOrganizerProfile`, `slugify`, `isUpcoming`, ...).

Every Server Action in `src/lib/actions/*.ts` reads and **mutates these module-level arrays directly** — `push`, `splice`, direct field assignment — then calls `revalidatePath()` on the routes that show the changed data. This is intentionally simple and has real consequences:

- **State is process-lifetime only.** A `npm run dev` restart (or a redeploy) wipes everything back to the seed data in `mock-data.ts`.
- **No real concurrency/consistency guarantees.** Fine for a single dev instance, not fine for anything else.
- **Mongoose models already exist** in `src/lib/db/models/` with shapes matching `src/types/index.ts`, and `src/lib/db/connect.ts` has a ready-to-use `connectToDatabase()`. Migrating a given feature means: set `MONGODB_URI`, call `connectToDatabase()` in the relevant Server Action, and replace the `mock-data.ts` array operations with the equivalent Mongoose queries. Nothing else in the component tree needs to change if the returned shapes stay the same.

## Auth

`src/lib/auth.ts` sets up Auth.js v5 with a `Credentials` provider that checks against `src/lib/mock-auth-store.ts` (which itself sits on top of the `users` array in `mock-data.ts`). All seeded accounts share one demo password. Google/GitHub provider config is present but commented out — see that file for what env vars would activate them.

Two independent fields ride on the session/JWT (`src/types/next-auth.d.ts`):
- **`role`** — `"developer" | "organizer" | "admin"`. Gates which route groups a user can reach.
- **`organizerStatus`** — `"none" | "pending" | "approved" | "rejected"`. Tracks the developer→organizer application workflow independently of `role`. An admin approving an application (`src/lib/actions/admin-actions.ts` → `approveOrganizerAction`) sets *both* `organizerStatus: "approved"` and `role: "organizer"` — they're kept in sync at that one call site, not derived from each other.

## Route structure & access control

- **Public:** `/`, `/events(/[slug])`, `/categories(/[slug])`, `/speakers(/[slug])`, `/organizers(/[slug])`, `/blog(/[slug])`, `/login`, `/register`.
- **`/dashboard/*`:** any authenticated user. Layout at `src/app/dashboard/layout.tsx` builds the sidebar (favorites, tickets, notifications, profile, and conditionally an "apply as organizer" / "application pending" link based on `organizerStatus`).
- **`/organizer/*`:** requires `role` of `organizer` or `admin`. `src/app/organizer/layout.tsx` also calls `getOrCreateOrganizerProfile()` on every render, so any organizer-role user always has an `Organizer` record to attach events to, even if they never went through the application form (e.g. an admin manually promoted them).
- **`/admin/*`:** requires `role === "admin"`.

`src/middleware.ts` (matcher: `/dashboard/:path*`, `/organizer/:path*`, `/admin/:path*`) is the intended enforcement point for redirecting unauthenticated users to `/login` and bouncing wrong-role users out of `/organizer` and `/admin`. Individual pages/layouts also re-check `auth()` server-side and `redirect()` as a second line of defense — don't rely on middleware alone when adding new protected pages.

## Rendering strategy

Server Components by default. A file gets `"use client"` only when it needs interactivity: forms (`useActionState`), anything reading `useSearchParams`/`usePathname` client-side for instant filter UI (`event-filters.tsx`, `event-toolbar.tsx`), toggle buttons with local optimistic state (`favorite-button.tsx`, `register-button.tsx`), or menus/sheets. Mutations go through Server Actions rather than API routes — the only Route Handler in the app is the Auth.js catch-all at `src/app/api/auth/[...nextauth]/route.ts`.

Because the root layout calls `auth()` (for the navbar's logged-in state), effectively every route renders dynamically — there's no static generation happening for the public marketing-style pages in production today.

## Event querying

`src/lib/query-events.ts` (`queryEvents`) is the one place that implements search (`q`), category/type/format filters, price filter, featured filter, organizer filter, sorting, and pagination over the `events` array. It's used by `/events`, `/categories/[slug]`, and `/organizers/[slug]`. Base filter is `status === "published"` — draft/cancelled/completed events never show up in discovery surfaces through this function (organizer's own "My events" table and admin's "All events" table bypass it and show every status, since those are management views, not discovery views).
