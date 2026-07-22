# Design System

DevEvents' visual identity is "terminal editorial": a dark, developer-native surface, a serif display face for warmth/trust, and a monospace face for technical metadata (dates, tags, IDs, ticket codes). This is a **single fixed dark theme**, not a light/dark togglable one — the dark surface is the brand, the same way Linear, Vercel, and Raycast's marketing sites commit to dark.

All tokens live in `src/app/globals.css`. Don't hardcode hex values in components — use the Tailwind utilities that map to these CSS variables (`bg-card`, `text-muted-foreground`, `border-border`, etc.) so a future theme adjustment is a one-file change.

## Color

| Token | Value | Use |
|---|---|---|
| `--background` | `#0a0b0d` | Page background (near-black, slightly blue) |
| `--foreground` | `#f2efe6` | Primary text (warm off-white, not pure white) |
| `--card` | `#131418` | Card/panel surfaces |
| `--popover` | `#16171c` | Dropdowns, popovers, dialogs |
| `--primary` | `#d7fb3f` | Electric lime — CTAs, active states, links-on-hover, chart series 1 |
| `--primary-foreground` | `#0a0b0d` | Text on top of `--primary` |
| `--secondary` | `#1c1d23` | Secondary buttons, subtle fills |
| `--muted` / `--muted-foreground` | `#1a1b20` / `#9b9890` | De-emphasized backgrounds/text |
| `--accent` | `#ff5a3c` | Terracotta — secondary accent, sparingly (used in hero background glow, not on interactive elements) |
| `--destructive` | `#ff5f5f` | Errors, delete actions |
| `--border` / `--input` | `color-mix(#f2efe6 12%/14%, transparent)` | Hairline borders and input borders — a translucent mix of the foreground color, not a flat gray |
| `--chart-1..5` | lime, terracotta, blue `#5fb4ff`, violet `#c792ff`, amber `#ffb84c` | Recharts series colors (`registrations-chart.tsx`) |

Primary color is used **deliberately sparingly** — it marks the one thing on a screen you'd want someone to notice (a CTA, an active nav item, a "you're registered" state), not decoration. Most of the UI is neutral (`background`/`card`/`border`/`muted-foreground`).

## Typography

Three font families, all loaded via `next/font/google` in `src/app/layout.tsx` and exposed as CSS variables consumed in `globals.css`:

| Role | Font | CSS | Where |
|---|---|---|---|
| Display | **Fraunces** (variable serif, optical sizing + soft/wonk axes enabled) | `.font-display` / `font-heading` | Page/section headings (`h1`/`h2` in page templates), brand wordmark |
| Body | **Manrope** | default (`font-sans`) | Everything else — paragraphs, labels, buttons, nav |
| Metadata | **JetBrains Mono** | `.font-mono-code` | Dates, prices, tags, ticket codes, stat labels, breadcrumbs, eyebrow labels above headings |

The mono face is a deliberate signature of the brand — anywhere data or a machine-generated value appears (a date range, an event type badge, a ticket code, a registered/capacity count) it renders in `font-mono-code`, uppercase, often with letter-spacing, to visually read as "system output" rather than prose. Headings use `italic` on selective words for emphasis (see the homepage hero: "in one place." is italic) rather than a second weight or color.

## Spacing & shape

- Base radius is `0.5rem` (`--radius`), deliberately sharper/smaller than shadcn's stock `0.625rem` — the brand wants "precise/technical," not "soft/friendly." `--radius-sm` through `--radius-4xl` scale off that base (see `@theme inline` in `globals.css`).
- Cards and sections use `border border-border` far more than `box-shadow` — flat, 1px hairlines are the primary way surfaces are separated, consistent with the "technical/raw" direction. Shadows appear only for deliberate emphasis (e.g. the `EventCard` hover state adds a colored glow shadow using `--primary`).

## Atmosphere

- `body` has two very low-opacity radial gradients (lime top-left, terracotta top-right) fixed to the viewport — subtle color wash, not a visible "gradient background."
- `.bg-grid` utility (in `globals.css`) draws a 40px grid of near-invisible lines, used behind hero/CTA sections with a radial mask so it fades toward the edges (see `Hero` and `Newsletter` components).
- `::selection` is styled to `--primary` / `--primary-foreground` — text selection matches the brand accent instead of the browser default blue.

## Iconography

[lucide-react](https://lucide.dev) is the icon set (`iconLibrary: "lucide"` in `components.json`). Two gaps are filled with hand-written SVGs since lucide dropped brand/logo glyphs:
- `src/components/shared/brand-icons.tsx` — GitHub, X (Twitter), LinkedIn, Google marks.
- `src/components/shared/category-icon.tsx` — maps a category's stored icon name (e.g. `"BrainCircuit"`) to its lucide component for the categories grid/pages.

## Components

UI primitives (`src/components/ui/*`) come from shadcn/ui's `"base-nova"` style, generated on top of `@base-ui/react` rather than Radix — see [ai-development-guide.md](./ai-development-guide.md) for the composition patterns this requires (`render` prop instead of `asChild`, `nativeButton`, no passing icon components across the server/client boundary). Treat files in `components/ui/` as close to generated code: restyle via the CSS variables above rather than hand-editing their internals where possible, so re-running `npx shadcn add` stays low-risk.

Feature components compose those primitives per domain (`components/events/`, `components/dashboard/`, `components/organizer/`, `components/admin/`, `components/auth/`, `components/home/`) plus a `components/shared/` folder for anything cross-cutting (empty states, section headings, pagination).
