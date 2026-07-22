# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

DevEvents — a platform for discovering, organizing, and registering for developer conferences, workshops, hackathons, webinars, and meetups. Public browsing (events/categories/speakers/organizers/blog), auth, a developer dashboard, an organizer console, and an admin console.

## Commands

```bash
npm run dev      # start dev server (Turbopack) on http://localhost:3000
npm run build    # production build (also runs the TypeScript check)
npm run start    # run the production build
npm run lint     # ESLint
npx tsc --noEmit # type-check only, faster than a full build
```

There is no test suite / test runner configured in this repo.

## Architecture

### Tech stack
Next.js 16 (App Router, Turbopack, React 19) · TypeScript · Tailwind CSS v4 · shadcn/ui · Auth.js v5 (`next-auth@beta`) · Mongoose (models defined, not yet wired to a live database).

### The data layer is entirely mock/in-memory right now
`src/lib/mock-data.ts` is the single source of truth for the whole app — events, categories, speakers, organizers, users, tickets, favorites, notifications, blog posts, seeded via module-level arrays and helper functions (`getEventBySlug`, `getOrganizerByOwnerId`, `getOrCreateOrganizerProfile`, `slugify`, etc.). Every Server Action in `src/lib/actions/*` mutates these arrays directly (push/splice/field assignment) rather than calling a database. **This state resets whenever the dev server restarts** — there is no persistence.

Mongoose schemas matching the same shapes already exist in `src/lib/db/models/*` (User, Event, Category, Speaker, Organizer, Ticket, Favorite, BlogPost, Notification) and a connection helper is at `src/lib/db/connect.ts`, but nothing calls them yet. To move off mock data: set `MONGODB_URI` in `.env.local`, call `connectToDatabase()`, and swap the `mock-data.ts` reads/writes in the relevant Server Actions for Mongoose queries — the type shapes in `src/types/index.ts` are designed to match the Mongoose models closely.

### Auth
`src/lib/auth.ts` configures Auth.js v5 with a **Credentials-only** provider (Google/GitHub are present in the login UI but commented out / unconfigured — see `src/lib/auth.ts` for where to add `AUTH_GOOGLE_ID` etc.). Credentials are checked against `src/lib/mock-auth-store.ts`, which layers an in-memory password store on top of `mock-data.ts` users; every seeded account shares one demo password (`DEMO_PASSWORD` in that file, shown on the `/login` page).

Session/JWT carries `id`, `role` (`developer | organizer | admin`), and `organizerStatus` (`none | pending | approved | rejected`) — see `src/types/next-auth.d.ts` for the module augmentation. These are two separate concerns: `role` gates which dashboard/routes a user can reach; `organizerStatus` tracks the developer→organizer approval workflow (`/dashboard/organizer-application` → admin approves in `/admin/organizers` → sets both `organizerStatus: "approved"` and `role: "organizer"`).

`src/middleware.ts` is where `/dashboard`, `/organizer`, `/admin` route protection and role gating is implemented (matcher covers those three prefixes) — check its current state before assuming routes are actually protected, since the guard logic there gets toggled during local development.

### shadcn/ui is on the Base UI backend, not Radix — this changes composition patterns
`components.json` uses `"style": "base-nova"`, meaning every primitive in `src/components/ui/*` wraps `@base-ui/react/*`, not `radix-ui`. This matters for anyone adding interactive components:

- There is **no `asChild` prop**. To make a `Button`, `DropdownMenuTrigger`, `SheetTrigger`, etc. render as a different element (typically a Next.js `Link`), use the `render` prop: `<Button render={<Link href="/x" />}>Label</Button>` — the component's own `children` become the rendered content, not the render element's children.
- When `render` points to something that isn't a native `<button>` (e.g. a `Link`), also pass `nativeButton={false}` on `Button`, or Base UI logs a console warning and applies wrong semantics/defaults.
- Icon components (e.g. from `lucide-react`) **cannot be passed as props from a Server Component into a Client Component** — function references aren't serializable across that boundary and it fails at runtime (not at typecheck). `src/components/dashboard/sidebar-nav.tsx` is the pattern to follow: the server-rendered layouts pass icon *names* (strings) and the client component resolves them through a local `iconMap`. `CategoryIcon` in `src/components/shared/category-icon.tsx` and the brand icons in `src/components/shared/brand-icons.tsx` (lucide dropped brand/logo glyphs like GitHub/X/LinkedIn/Google — these are hand-drawn SVG substitutes) follow the same string-key/map convention.

### Route structure
- Public: `/`, `/events` (+ `/events/[slug]`), `/categories` (+ `[slug]`), `/speakers` (+ `[slug]`), `/organizers` (+ `[slug]`), `/blog` (+ `[slug]`), `/login`, `/register`.
- `/dashboard/*` — any logged-in user (favorites, tickets, notifications, profile, organizer application).
- `/organizer/*` — `role: "organizer"` or `"admin"`. The layout (`src/app/organizer/layout.tsx`) auto-provisions an `Organizer` profile for the logged-in user via `getOrCreateOrganizerProfile` if one doesn't exist yet, so every organizer-role user always has something to attach events to.
- `/admin/*` — `role: "admin"` only.

Event discovery/filtering logic (search, category/type/format/price filters, sort, pagination) is centralized in `src/lib/query-events.ts` (`queryEvents`) and reused by the `/events` listing, category pages, and organizer pages — extend that function rather than re-filtering the `events` array ad hoc.

### Design system
Single fixed dark theme (not a light/dark toggle) defined as CSS custom properties in `src/app/globals.css`, generated by shadcn but hand-edited with the project's palette (lime primary, near-black background). Three font families loaded via `next/font/google` in `src/app/layout.tsx`: Fraunces (`font-display`, headlines), Manrope (body/default), JetBrains Mono (`font-mono-code`, used for dates/tags/metadata throughout). `.bg-grid` utility in `globals.css` provides the background grid texture used on hero/CTA sections.
