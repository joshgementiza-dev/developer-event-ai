# AI Development Guide

Guidance for AI coding agents (Claude Code and similar) working in this repository. `CLAUDE.md` at the repo root is the short version auto-loaded into context; this is the fuller version with examples and the reasoning behind each rule. Read [architecture.md](./architecture.md) first if you haven't — this doc assumes you know the shape of the app.

## The most important thing: this shadcn install is Base UI, not Radix

`components.json` → `"style": "base-nova"`. Every primitive in `src/components/ui/*` wraps `@base-ui/react/*`. If your training data or instincts say "shadcn = Radix," override that here — the two libraries look similar but the composition API differs in ways that fail silently or fail at runtime instead of at typecheck. This caused three real, shipped-then-caught bugs during the initial build. Know them before you add more UI code:

### 1. No `asChild` — use `render`

Radix pattern (**wrong here**):
```tsx
<Button asChild>
  <Link href="/events">Browse</Link>
</Button>
```

Base UI pattern (**correct**):
```tsx
<Button render={<Link href="/events" />}>Browse</Button>
```
The component's own `children` ("Browse") become the rendered content; the element passed to `render` supplies the tag/props (`href`, `onClick`, etc.), not its own children. This applies to every primitive that supports composition: `Button`, `DropdownMenuTrigger`, `DropdownMenuItem`, `SheetTrigger`, `DialogTrigger`, `TooltipTrigger`. If you write `asChild` anywhere in this repo, it will be silently ignored and forwarded to the DOM as an invalid attribute (React will warn, the wrapped child won't get the intended behavior).

### 2. `nativeButton={false}` when `Button` doesn't render a `<button>`

`Button` defaults to assuming it outputs a native `<button>` (applies `type="button"`, certain ARIA defaults). When you point `render` at something else — almost always a `Link` — tell it so:
```tsx
<Button nativeButton={false} render={<Link href="/events/new" />}>
  Create event
</Button>
```
Skipping this doesn't break functionality but logs a Base UI console warning on every render and applies wrong semantics. Grep the codebase for `nativeButton={false}` to see the full set of existing examples (navbar, mobile nav, pagination, event row actions, organizer/organizers pages).

### 3. Never pass an icon component as a prop from a Server Component into a Client Component

```tsx
// ❌ layout.tsx is a Server Component; SidebarNav is "use client".
// This throws at runtime: "Functions cannot be passed directly to Client Components"
import { Heart } from "lucide-react";
const items = [{ href: "/dashboard/favorites", icon: Heart }];
return <SidebarNav items={items} />;
```
Function references (including component references like a lucide icon) aren't serializable across the RSC server/client boundary. **TypeScript will not catch this** — it fails only when the page actually renders, and it took down every dashboard layout the first time it happened. The fix used throughout this repo: pass a string key from the server, resolve it to a component inside the client component via a local map.
```tsx
// server (layout.tsx)
const items = [{ href: "/dashboard/favorites", icon: "Heart" }];

// client (sidebar-nav.tsx)
const iconMap = { Heart, LayoutDashboard, /* ... */ } as const;
const Icon = iconMap[item.icon];
```
See `src/components/dashboard/sidebar-nav.tsx`, `src/components/shared/category-icon.tsx`, and `src/components/shared/brand-icons.tsx` for the established pattern — reuse it, don't reinvent it, when a new list of icon+label items needs to cross that boundary.

Server-to-server prop passing (e.g. `StatCard`'s `icon` prop, `EmptyState`'s `icon` prop — both are Server Components used from other Server Components) is fine and does **not** need this treatment. The rule only applies when the receiving component has `"use client"`.

## Working with the mock data layer

There's no database. `src/lib/mock-data.ts` holds every entity as a plain in-memory array. When adding a feature that needs to read or write data:

1. **Reading:** import the array or an existing lookup helper (`getEventBySlug`, `getUserById`, etc.) directly into a Server Component. No fetch, no API route.
2. **Writing:** add a function to the relevant file in `src/lib/actions/` (create a new one per domain if none fits — see the existing split: `event-actions`, `favorite-actions`, `ticket-actions`, `notification-actions`, `profile-actions`, `organizer-actions`, `admin-actions`, `auth-actions`). Every action:
   - Starts with `"use server"` at the top of the file.
   - Calls `await auth()` and checks the session/role before mutating anything — there is no other authorization layer once you're inside a Server Action.
   - Mutates the `mock-data.ts` array in place (`push`, `splice`, or direct field assignment on a found object) rather than replacing it — components elsewhere hold references into these arrays.
   - Calls `revalidatePath()` for every route that displays the data it just changed.
   - Returns a plain `{ error }` or `{ success }` / domain object — not thrown exceptions — so client components can branch on the result (see any `useActionState` usage for the pattern).
3. Remember this state doesn't survive a server restart. Don't design a feature that assumes seeded data will still be there after a redeploy — treat the seed data in `mock-data.ts` as a fixture, not a database dump.

If a task explicitly asks you to move a feature onto a real database, see the "data layer" section of [architecture.md](./architecture.md) — the Mongoose models already exist and are shaped to match; the Server Action bodies are what change, not the component tree.

## Adding a new page

1. Decide access level (public / any logged-in user / organizer+admin / admin-only) and put the route under the matching existing tree (`app/`, `app/dashboard/`, `app/organizer/`, `app/admin/`). Protected trees already have a `layout.tsx` doing the `auth()` check and building the sidebar — you don't need to repeat that per-page, but do re-check `session.user.role` in the page itself if the action it performs is sensitive (defense in depth, matching the existing pages).
2. Server Component by default. Only add `"use client"` when you need `useState`/`useEffect`/event handlers/`useSearchParams` for client-side URL updates.
3. Reuse `DashboardShell` + `SidebarNav` for any new protected section rather than building another sidebar layout.
4. Reuse `EmptyState`, `SectionHeading`, `ResultsPagination` from `components/shared/` instead of one-off markup.
5. For anything list/filter/sort/paginate-shaped over events, extend `queryEvents()` in `src/lib/query-events.ts` rather than filtering the `events` array locally in a page.

## Verifying a change

There's no test suite. Before considering a change done:

```bash
npx tsc --noEmit   # catches type errors — does NOT catch the icon-serialization issue above
npm run lint       # ESLint
npm run build      # also currently the most reliable way to confirm every route compiles
```

`tsc` and `npm run build` will **not** catch a server→client icon prop (or any RSC serialization violation) — that only surfaces when the route actually renders. If you touch anything that passes props from a Server Component into a `"use client"` component, load the affected route(s) in a browser (or drive one headlessly) and check the console, not just the terminal.

If you need to smoke-test interactive flows (login, form submission, a Server Action) and don't have a way to click through the app yourself, Playwright works against the dev server without adding it as a project dependency: `npm install --no-save playwright`, `npx playwright install chromium`, then drive it with a throwaway script (`NODE_PATH` pointed at the project's `node_modules` if the script lives outside the repo). Uninstall it (`npm uninstall playwright`) when done — it's a verification tool, not a project dependency, and there's no test runner configured to keep it around for.

## Things that look like bugs but aren't

Encountered during the initial build — worth knowing so you don't spend time "fixing" them:

- **First navigation to a not-yet-visited dynamic route can appear to silently fail** (URL doesn't change, or an automated click seems to do nothing) in `next dev` with Turbopack. That route is compiling on-demand for the first time, which can take several seconds; a script that doesn't wait for it can read stale state. This is dev-only compile latency, not a routing bug — it doesn't reproduce on second visit or in a production build.
- **A chart (Recharts) screenshotted immediately after its container becomes visible can show wrong/degenerate axis labels** (e.g. every tick reading "0"). Recharts animates axes/bars in on mount; a screenshot taken mid-animation catches an intermediate frame. Wait for the animation (or check the actual rendered values via the DOM, not a single early screenshot) before concluding the data or scale is wrong.
- **A test account appearing unable to register for a specific event** may be seeded that way on purpose — check `tickets` in `mock-data.ts` before assuming the register flow is broken. Several demo accounts start pre-registered for a few events so the dashboard/tickets views have something to show immediately.
