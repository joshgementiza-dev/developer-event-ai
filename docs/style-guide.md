# DevEvents Style Guide

Design reference for the **terminal editorial** design system. Single fixed dark theme — not a toggle. All components are authored and tested dark-only.

**Stack:** Next.js 16 App Router · Tailwind CSS v4 · shadcn/ui (`base-nova` style, Base UI backend) · `class-variance-authority`

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Typography](#2-typography)
3. [Color Palette](#3-color-palette)
4. [Spacing & Radius](#4-spacing--radius)
5. [Buttons](#5-buttons)
6. [Badges](#6-badges)
7. [Cards](#7-cards)
8. [Form Inputs](#8-form-inputs)
9. [Select](#9-select)
10. [Dialog](#10-dialog)
11. [Dropdown Menu](#11-dropdown-menu)
12. [Tooltip](#12-tooltip)
13. [Tabs](#13-tabs)
14. [Other UI Primitives](#14-other-ui-primitives)
15. [Shared Components](#15-shared-components)
16. [Layout Patterns](#16-layout-patterns)
17. [Background & Decoration](#17-background--decoration)
18. [Interactive Patterns](#18-interactive-patterns)
19. [Icon Rules](#19-icon-rules)
20. [Accessibility Conventions](#20-accessibility-conventions)

---

## 1. Design Philosophy

| Concept | Application |
|---|---|
| **Terminal editorial** | Dark surface → developer trust. Serif headline → warmth. Mono type → technical precision. |
| **Single dark theme** | No `light` class, no `prefers-color-scheme` toggle. The dark aesthetic is the brand. |
| **Lime primary** | `#d7fb3f` — electric, high contrast against near-black. Used for primary actions, focus rings, active states, and eyebrow labels. |
| **Accent orange** | `#ff5a3c` — secondary pop. Used sparingly: glow blobs, hackathon type colour, destructive-adjacent accents. |
| **Mono for metadata** | Dates, prices, tags, locations, IDs, and eyebrow labels always use `font-mono-code`. Never use mono for body prose. |

---

## 2. Typography

Three typefaces are loaded via `next/font/google` in `src/app/layout.tsx` and exposed as CSS custom properties.

### Font families

| CSS variable | Tailwind class | Typeface | Role |
|---|---|---|---|
| `--font-display` | `font-display` | Fraunces (serif) | Headlines, titles, card headings |
| `--font-body` | `font-sans` (default) | Manrope (sans-serif) | All body text — applied globally on `html` |
| `--font-mono-code` | `font-mono-code` | JetBrains Mono | Dates, prices, tags, eyebrows, metadata |

> `font-mono` (Tailwind alias) also maps to `--font-mono-code`. Either class works.

### Display — Fraunces

Use for all headings. Pair with `font-medium` and `tracking-tight`.

```tsx
<h1 className="font-display text-5xl font-medium tracking-tight text-balance">
  Every developer event worth your time,{" "}
  <span className="italic text-primary">in one place.</span>
</h1>
```

| Scale | Usage |
|---|---|
| `text-5xl / text-6xl` | Hero `<h1>` |
| `text-4xl` | Page title `<h1>` |
| `text-3xl` | Section heading `<h2>` |
| `text-2xl` | Sub-section heading `<h3>` |
| `text-xl` | Card title in content areas |
| `text-lg` | Card title in dense grids |

- Italic + `text-primary` is reserved for hero-level emphasis only (`<span className="italic text-primary">`).
- Always add `text-balance` to multi-line display text to prevent orphaned words.

### Body — Manrope

Applied globally. No explicit class needed unless overriding.

| Scale | Usage |
|---|---|
| `text-lg` | Lead copy, taglines |
| `text-base` | Default body paragraph |
| `text-sm` | Secondary copy, UI labels, descriptions |
| `text-xs` | Fine print, captions |

Muted body text uses `text-muted-foreground`.

### Mono — JetBrains Mono

```tsx
{/* Eyebrow label */}
<p className="font-mono-code text-xs uppercase tracking-widest text-primary">
  Upcoming events
</p>

{/* Metadata row */}
<div className="flex items-center gap-1.5 font-mono-code text-xs text-muted-foreground">
  <Calendar className="h-3.5 w-3.5" />
  OCT 12–14, 2026
</div>

{/* Price */}
<span className="font-mono-code text-sm text-primary">$299</span>
```

Eyebrow labels: `font-mono-code text-xs uppercase tracking-widest text-primary`  
Section sublabels: `font-mono-code text-[10px] uppercase tracking-widest text-muted-foreground`  
Metadata rows: `font-mono-code text-xs text-muted-foreground`

---

## 3. Color Palette

All values are CSS custom properties in `src/app/globals.css`. Always reference tokens — never hardcode hex values in components.

### Surface tokens

| Token | Hex | Usage |
|---|---|---|
| `--background` | `#0a0b0d` | Page background (`bg-background`) |
| `--card` | `#131418` | Card surface (`bg-card`) |
| `--popover` | `#16171c` | Popovers, dropdowns, dialog |
| `--muted` | `#1a1b20` | Muted surface, tab list background |
| `--secondary` | `#1c1d23` | Secondary button, hover state |

### Content tokens

| Token | Hex | Usage |
|---|---|---|
| `--foreground` | `#f2efe6` | Primary text (`text-foreground`) |
| `--card-foreground` | `#f2efe6` | Text on cards |
| `--muted-foreground` | `#9b9890` | Secondary text (`text-muted-foreground`) |

### Brand tokens

| Token | Hex | Usage |
|---|---|---|
| `--primary` | `#d7fb3f` | Primary buttons, focus rings, eyebrows, active states |
| `--primary-foreground` | `#0a0b0d` | Text on primary backgrounds |
| `--accent` | `#ff5a3c` | Accent highlights, glow blobs |
| `--accent-foreground` | `#0a0b0d` | Text on accent backgrounds |
| `--destructive` | `#ff5f5f` | Error states, delete actions |

### Border / ring tokens

| Token | Value | Usage |
|---|---|---|
| `--border` | foreground @ 12% | Default borders (`border-border`) |
| `--input` | foreground @ 14% | Input borders |
| `--ring` | `#d7fb3f` | Focus ring colour |

### Chart / event-type tokens

These double as semantic colours for event type labels throughout the UI.

| Token | Hex | Event type |
|---|---|---|
| `--chart-1` | `#d7fb3f` | Conference |
| `--chart-2` | `#ff5a3c` | Hackathon |
| `--chart-3` | `#5fb4ff` | Workshop |
| `--chart-4` | `#c792ff` | Webinar |
| `--chart-5` | `#ffb84c` | Meetup |

```tsx
// In EventCard — event type colour map
const typeAccent: Record<Event["type"], string> = {
  conference: "text-chart-1",
  hackathon:  "text-chart-2",
  workshop:   "text-chart-3",
  webinar:    "text-chart-4",
  meetup:     "text-chart-5",
};
```

---

## 4. Spacing & Radius

### Radius scale

Base radius is `--radius: 0.5rem`. All other steps are derived:

| Token | Calc | Approx |
|---|---|---|
| `--radius-sm` | `radius × 0.6` | `0.3rem` |
| `--radius-md` | `radius × 0.8` | `0.4rem` |
| `--radius-lg` | `radius` | `0.5rem` |
| `--radius-xl` | `radius × 1.4` | `0.7rem` |
| `--radius-2xl` | `radius × 1.8` | `0.9rem` |
| `--radius-3xl` | `radius × 2.2` | `1.1rem` |
| `--radius-4xl` | `radius × 2.6` | `1.3rem` |

### Common patterns

```
Cards:          rounded-xl  (0.7rem)
Buttons:        rounded-lg  (0.5rem)
Inputs:         rounded-lg  (0.5rem)
Badges:         rounded-4xl (full pill)
Icon buttons:   rounded-lg or rounded-md (scaled with size)
```

### Page container

```tsx
<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
```

---

## 5. Buttons

**File:** `src/components/ui/button.tsx`  
**Primitive:** `@base-ui/react/button`

> **No `asChild`.** Base UI uses the `render` prop instead. See [Base UI note](#base-ui-render-prop) below.

### Variants

| Variant | When to use |
|---|---|
| `default` | Primary CTA — filled lime |
| `secondary` | Secondary action — subtle dark fill |
| `outline` | Tertiary action — border only |
| `ghost` | Icon buttons, nav items, low-emphasis actions |
| `destructive` | Delete, remove — red tint |
| `link` | Inline text links with underline on hover |

```tsx
<Button variant="default">Create Event</Button>
<Button variant="secondary">Save Draft</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">View details</Button>
<Button variant="destructive">Delete</Button>
<Button variant="link">Learn more</Button>
```

### Sizes

| Size | Height | Use case |
|---|---|---|
| `xs` | 24px | Dense tables, compact toolbars |
| `sm` | 28px | Secondary actions beside a default button |
| `default` | 32px | Standard — most use cases |
| `lg` | 36px | Hero CTAs |
| `icon-xs` | 24×24 | Tiny inline icon action |
| `icon-sm` | 28×28 | Card-level icon action |
| `icon` | 32×32 | Standard icon button |
| `icon-lg` | 36×36 | Prominent icon action |

```tsx
<Button size="lg">Register Now</Button>
<Button size="icon" aria-label="Add to favorites"><Star /></Button>
```

### Inline icons

Add `data-icon="inline-start"` or `data-icon="inline-end"` to an SVG inside a button to automatically tighten the padding on that side:

```tsx
<Button>
  <Plus data-icon="inline-start" />
  Create Event
</Button>

<Button variant="outline">
  Browse Events
  <ArrowRight data-icon="inline-end" />
</Button>
```

### Base UI render prop

To render a `Button` as a Next.js `Link`:

```tsx
import Link from "next/link";

<Button render={<Link href="/events" />} nativeButton={false}>
  Browse Events
</Button>
```

Pass `nativeButton={false}` whenever `render` points to a non-`<button>` element to suppress the Base UI console warning.

---

## 6. Badges

**File:** `src/components/ui/badge.tsx`

Full pill shape (`rounded-4xl`), height `h-5`, `text-xs`.

### Variants

| Variant | Usage |
|---|---|
| `default` | Lime fill — primary status |
| `secondary` | Muted fill — neutral tags |
| `outline` | Border only — category labels |
| `destructive` | Error / danger status |
| `ghost` | Subtle hover-only fill |
| `link` | Text link style |

```tsx
<Badge variant="default">Published</Badge>
<Badge variant="secondary">Draft</Badge>
<Badge variant="outline">Workshop</Badge>
<Badge variant="destructive">Cancelled</Badge>
```

### Event-type label pattern

For type labels overlaid on images (e.g. EventCard), do **not** use `<Badge>`. Use a plain `<span>` with mono styling:

```tsx
<span className={`font-mono-code text-[10px] uppercase tracking-wider bg-background/90 backdrop-blur px-2 py-1 rounded ${typeAccent[event.type]}`}>
  {formatEventType(event.type)}
</span>
```

---

## 7. Cards

**File:** `src/components/ui/card.tsx`

Composed from named slots. Background `bg-card`, ring `ring-1 ring-foreground/10`, rounded `rounded-xl`.

### Slots

| Component | Role |
|---|---|
| `Card` | Outer wrapper. Accepts `size="default"` (default) or `size="sm"` |
| `CardHeader` | Auto-grid: title + description in col 1, action in col 2 |
| `CardTitle` | `font-heading text-base font-medium` |
| `CardDescription` | `text-sm text-muted-foreground` |
| `CardAction` | Top-right slot — spans 2 header rows |
| `CardContent` | Padded body area |
| `CardFooter` | `bg-muted/50 border-t` — for actions or meta |

```tsx
<Card>
  <CardHeader>
    <CardTitle>Upcoming Events</CardTitle>
    <CardDescription>Events you've registered for</CardDescription>
    <CardAction>
      <Button size="xs" variant="outline">View all</Button>
    </CardAction>
  </CardHeader>
  <CardContent>
    {/* content */}
  </CardContent>
  <CardFooter>
    <p className="text-xs text-muted-foreground">Last updated 2h ago</p>
  </CardFooter>
</Card>
```

### Sizes

```tsx
<Card size="default">  {/* --card-spacing: spacing(4) = 1rem */}
<Card size="sm">       {/* --card-spacing: spacing(3) = 0.75rem */}
```

### Leading image

Place an `<img>` or `<Image>` as the **first child** of `<Card>` and it auto-receives `rounded-t-xl`:

```tsx
<Card>
  <Image src={event.coverImage} alt="" fill className="object-cover" />
  <CardHeader>...</CardHeader>
</Card>
```

---

## 8. Form Inputs

**Files:** `src/components/ui/input.tsx`, `src/components/ui/textarea.tsx`, `src/components/ui/label.tsx`  
**Primitive:** `@base-ui/react/input`

Height `h-8`, `rounded-lg`, `border-input`, `bg-transparent`.

### States

```tsx
{/* Default */}
<Label htmlFor="email">Email</Label>
<Input id="email" type="email" placeholder="you@example.com" />

{/* Error — aria-invalid triggers red ring automatically */}
<Input aria-invalid defaultValue="bad@" />
<p className="text-xs text-destructive">Enter a valid email address.</p>

{/* Disabled */}
<Input disabled placeholder="Read only" />
```

> Apply `aria-invalid` (boolean attribute) to trigger the error ring. No extra class needed — it's handled by the component's CVA class list.

### Textarea

```tsx
<Label htmlFor="bio">Bio</Label>
<Textarea id="bio" placeholder="Tell us about yourself…" rows={4} />
```

---

## 9. Select

**File:** `src/components/ui/select.tsx`  
**Primitive:** `@base-ui/react/select`

```tsx
import {
  Select, SelectTrigger, SelectValue,
  SelectContent, SelectGroup, SelectLabel,
  SelectItem, SelectSeparator,
} from "@/components/ui/select";

<Select>
  <SelectTrigger className="w-48">
    <SelectValue placeholder="Event type" />
  </SelectTrigger>
  <SelectContent>
    <SelectGroup>
      <SelectLabel>In-person</SelectLabel>
      <SelectItem value="conference">Conference</SelectItem>
      <SelectItem value="workshop">Workshop</SelectItem>
      <SelectItem value="hackathon">Hackathon</SelectItem>
    </SelectGroup>
    <SelectSeparator />
    <SelectGroup>
      <SelectLabel>Online</SelectLabel>
      <SelectItem value="webinar">Webinar</SelectItem>
      <SelectItem value="meetup">Meetup</SelectItem>
    </SelectGroup>
  </SelectContent>
</Select>
```

Two trigger sizes: `size="default"` (h-8) and `size="sm"` (h-7).

---

## 10. Dialog

**File:** `src/components/ui/dialog.tsx`  
**Primitive:** `@base-ui/react/dialog`

Modal dialog with backdrop blur overlay. Max width `sm:max-w-sm` by default.

```tsx
import {
  Dialog, DialogTrigger, DialogContent,
  DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";

<Dialog>
  <DialogTrigger render={<Button />}>Open dialog</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Confirm registration</DialogTitle>
      <DialogDescription>
        You're about to register for React Summit 2026.
      </DialogDescription>
    </DialogHeader>
    {/* body content */}
    <DialogFooter showCloseButton>
      <Button>Confirm</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

- `showCloseButton` on `DialogContent` renders the ✕ button in the top-right (default `true`).
- `showCloseButton` on `DialogFooter` appends a "Close" outline button to the footer row.

---

## 11. Dropdown Menu

**File:** `src/components/ui/dropdown-menu.tsx`  
**Primitive:** `@base-ui/react/menu`

```tsx
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";

<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
    <MoreHorizontal />
  </DropdownMenuTrigger>
  <DropdownMenuContent align="end">
    <DropdownMenuLabel>Actions</DropdownMenuLabel>
    <DropdownMenuSeparator />
    <DropdownMenuItem>
      <Pencil /> Edit event
      <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
    </DropdownMenuItem>
    <DropdownMenuItem variant="destructive">
      <Trash2 /> Delete
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

`DropdownMenuItem` accepts `variant="destructive"` for red-tinted destructive actions.  
Use `inset` on items that need left padding to align with labelled items.

---

## 12. Tooltip

**File:** `src/components/ui/tooltip.tsx`  
**Primitive:** `@base-ui/react/tooltip`

`TooltipProvider` is already mounted in the root layout with `delay={150}`. No need to add it per-usage.

```tsx
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

<Tooltip>
  <TooltipTrigger render={<Button variant="ghost" size="icon" />}>
    <Heart />
  </TooltipTrigger>
  <TooltipContent>Add to favorites</TooltipContent>
</Tooltip>
```

Default side is `top`. Override with `side="bottom"`, `side="right"`, etc.

---

## 13. Tabs

**File:** `src/components/ui/tabs.tsx`  
**Primitive:** `@base-ui/react/tabs`

Two list variants: `default` (pill background on list) and `line` (underline indicator).

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

{/* Default variant */}
<Tabs defaultValue="upcoming">
  <TabsList>
    <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
    <TabsTrigger value="past">Past</TabsTrigger>
  </TabsList>
  <TabsContent value="upcoming">...</TabsContent>
  <TabsContent value="past">...</TabsContent>
</Tabs>

{/* Line variant */}
<TabsList variant="line">
  <TabsTrigger value="overview">Overview</TabsTrigger>
  <TabsTrigger value="attendees">Attendees</TabsTrigger>
</TabsList>
```

Vertical orientation: `<Tabs orientation="vertical">` — triggers flex-col layout on the list.

---

## 14. Other UI Primitives

### Separator

```tsx
<Separator />                              {/* horizontal */}
<Separator orientation="vertical" />      {/* vertical */}

{/* "or" divider */}
<div className="flex items-center gap-4">
  <Separator className="flex-1" />
  <span className="font-mono-code text-xs text-muted-foreground">or</span>
  <Separator className="flex-1" />
</div>
```

### Skeleton

```tsx
import { Skeleton } from "@/components/ui/skeleton";

<Skeleton className="h-48 w-full rounded-xl" />   {/* card image placeholder */}
<Skeleton className="h-4 w-3/4" />                 {/* text line placeholder */}
```

### Avatar

```tsx
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

<Avatar>
  <AvatarImage src={user.avatarUrl} alt={user.name} />
  <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
</Avatar>
```

### Progress

```tsx
import { Progress } from "@/components/ui/progress";

<Progress value={72} className="h-1.5" />
```

### Accordion

```tsx
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";

<Accordion type="single" collapsible>
  <AccordionItem value="faq-1">
    <AccordionTrigger>Is there a refund policy?</AccordionTrigger>
    <AccordionContent>Full refunds up to 7 days before the event.</AccordionContent>
  </AccordionItem>
</Accordion>
```

### Sheet

Slide-in panel — used for the mobile nav.

```tsx
import { Sheet, SheetTrigger, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

<Sheet>
  <SheetTrigger render={<Button variant="ghost" size="icon" />}>
    <Menu />
  </SheetTrigger>
  <SheetContent side="left">
    <SheetHeader>
      <SheetTitle>Navigation</SheetTitle>
    </SheetHeader>
    {/* nav items */}
  </SheetContent>
</Sheet>
```

---

## 15. Shared Components

### SectionHeading

**File:** `src/components/shared/section-heading.tsx`

Reusable section intro block with optional eyebrow, title, description, and action link.

```tsx
import { SectionHeading } from "@/components/shared/section-heading";

<SectionHeading
  eyebrow="Upcoming"           // font-mono-code uppercase text-primary
  title="Don't Miss These Events"
  description="Hand-picked conferences in the next 30 days."
  action={{ href: "/events", label: "View all" }}
/>
```

All props except `title` are optional. The action link has a hover `ArrowRight` nudge animation.

### EmptyState

**File:** `src/components/shared/empty-state.tsx`

```tsx
import { EmptyState } from "@/components/shared/empty-state";
import { Inbox } from "lucide-react";

<EmptyState
  icon={Inbox}
  title="No notifications yet"
  description="Event updates and registration confirmations appear here."
  action={<Button variant="outline">Browse events</Button>}
/>
```

The `icon` prop takes a `LucideIcon` directly (no string-key indirection). Safe to pass from a server component.

### StatCard

**File:** `src/components/dashboard/stat-card.tsx`

Used in dashboard overview grids.

```tsx
import { StatCard } from "@/components/dashboard/stat-card";
import { Users } from "lucide-react";

<StatCard
  label="Total Attendees"   // font-mono-code uppercase text-muted-foreground
  value="4,217"             // font-display text-3xl
  icon={Users}              // text-primary, h-4 w-4
  hint="+12% this month"    // optional text-xs text-muted-foreground
/>
```

### CategoryIcon

**File:** `src/components/shared/category-icon.tsx`

Maps a category `slug` string to a Lucide icon. Use this pattern for any icon that needs to cross the server/client boundary.

```tsx
<CategoryIcon slug={category.slug} className="h-5 w-5" />
```

### Brand icons

**File:** `src/components/shared/brand-icons.tsx`

Hand-drawn SVG substitutes for logos that Lucide removed (GitHub, X/Twitter, LinkedIn, Google). Import by name:

```tsx
import { GitHubIcon, XIcon, LinkedInIcon, GoogleIcon } from "@/components/shared/brand-icons";
```

---

## 16. Layout Patterns

### Page container

```tsx
<div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
```

### Dashboard / admin shell

```tsx
// grid: 220px sidebar + content
<div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
  <aside className="lg:sticky lg:top-24 lg:h-fit">
    {/* SidebarNav */}
  </aside>
  <div className="min-w-0">
    {/* page content */}
  </div>
</div>
```

Use `DashboardShell` from `src/components/dashboard/dashboard-shell.tsx` — it encapsulates this grid and renders `SidebarNav`.

### Sidebar nav active state

Active: `bg-primary text-primary-foreground font-medium`  
Inactive: `text-muted-foreground hover:bg-secondary hover:text-foreground`

### Section rhythm

```
Section padding:      pt-12  (after separator border-t)
Section gap:          space-y-8  (between sub-blocks inside a section)
Subsection gap:       space-y-3
Between page sections: py-16 or py-20
```

---

## 17. Background & Decoration

### Body background

Set on `<body>` in `globals.css`. Two fixed radial gradients provide the ambient glow — don't repeat these in individual sections.

```css
background-image:
  radial-gradient(circle at 15% 0%,  color-mix(in oklab, #d7fb3f 7%, transparent), transparent 40%),
  radial-gradient(circle at 85% 15%, color-mix(in oklab, #ff5a3c 6%, transparent), transparent 45%);
background-attachment: fixed;
```

### `.bg-grid` utility

40×40 px hairline grid. Always pair with a radial `[mask-image]` gradient to fade edges:

```tsx
<div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black_40%,transparent_100%)]" />
```

### Ambient glow blobs

Use on hero and CTA sections. One primary blob, one accent blob per section:

```tsx
<div className="absolute -top-24 right-[-10%] h-96 w-96 rounded-full bg-primary/10 blur-3xl" />
<div className="absolute top-40 left-[-10%]  h-72 w-72 rounded-full bg-accent/10  blur-3xl" />
```

### Card hover glow

Applied on `EventCard`. Adds a 1 px lime ring + soft shadow on hover:

```tsx
className="... transition-all hover:-translate-y-1
  hover:border-primary/50
  hover:shadow-[0_0_0_1px_var(--primary),0_16px_40px_-16px_rgba(215,251,63,0.25)]"
```

---

## 18. Interactive Patterns

### Focus ring

Applied globally in `globals.css`:
```css
* { @apply border-border outline-ring/50; }
```
All interactive components use `focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring`. This is lime at 50% opacity. Don't override it unless absolutely necessary.

### Text selection

```css
::selection {
  background: var(--primary);   /* lime */
  color: var(--primary-foreground);  /* near-black */
}
```
Defined globally. No class needed.

### `text-balance`

Apply to all headlines and card titles to prevent orphaned single-word last lines:

```tsx
<h1 className="font-display text-4xl font-medium text-balance">...</h1>
<h3 className="font-display text-lg font-medium leading-snug text-balance">...</h3>
```

### Inline navigation animation

```tsx
// Arrow nudge on link hover
<Link className="group flex items-center gap-1.5 hover:text-primary transition-colors">
  View all events
  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
</Link>
```

### Pulsing status indicator

```tsx
<span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
```

---

## 19. Icon Rules

### Lucide icons — general usage

```tsx
import { Calendar, MapPin, Wifi } from "lucide-react";

<Calendar className="h-4 w-4 shrink-0" />
```

Default Tailwind size for icons inside buttons: `size-4` (auto-applied by Button's CVA when no `size-*` class is set on the `<svg>`).

### Server → Client icon serialization

**Problem:** Lucide icon components are functions and cannot be serialized across the React server/client boundary as props.

**Solution:** Pass icon names as strings and resolve them via a local `iconMap` in the client component.

```tsx
// server component (layout.tsx)
const items = [
  { href: "/admin", label: "Overview", icon: "LayoutDashboard" },
  { href: "/admin/users", label: "Users", icon: "Users" },
];

// client component (sidebar-nav.tsx)
const iconMap: Record<string, LucideIcon> = {
  LayoutDashboard,
  Users,
  // ...
};

const Icon = iconMap[item.icon];
<Icon className="h-4 w-4 shrink-0" />
```

See `src/components/dashboard/sidebar-nav.tsx` for the full pattern.  
`StatCard` and `EmptyState` accept `LucideIcon` directly because they are server components — this is safe.

---

## 20. Accessibility Conventions

| Pattern | Rule |
|---|---|
| Icon-only buttons | Always include `aria-label` |
| Error inputs | Use `aria-invalid` (boolean) — triggers visual error state automatically |
| Screen-reader text | `<span className="sr-only">` |
| Heading order | `h1` → page title, `h2` → sections, `h3` → subsections. Don't skip levels. |
| Image alt text | Decorative images use `alt=""`. Meaningful images use a descriptive string. |
| Focus management | Never remove `:focus-visible` outlines. The ring is lime — high contrast on the dark surface. |
| Dialogs | `DialogTitle` and `DialogDescription` are required for screen reader announcement. |
| Colour alone | Never convey state with colour alone — always pair with an icon, label, or text. |
