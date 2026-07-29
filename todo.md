# DevEvents — Project Status & Todo

_Last updated: 2026-07-29 · Branch: `feat/blog-authoring`_

---

## What's Done

### Public Pages
- [x] Home (`/`) — hero, categories grid, featured events, speakers, organizers, newsletter CTA
- [x] Events browse (`/events`) — search, filter (category / type / format / price), sort, pagination
- [x] Event detail (`/events/[slug]`) — registration, favorites, capacity, related events, iCal export, share
- [x] Categories (`/categories`, `/categories/[slug]`)
- [x] Speakers (`/speakers`, `/speakers/[slug]`)
- [x] Organizers (`/organizers`, `/organizers/[slug]`)
- [x] Blog (`/blog`, `/blog/[slug]`) — 4 seeded posts, featured post display

### Auth
- [x] Email + password login/register (Credentials provider via Auth.js v5)
- [x] JWT session carries `id`, `role`, `organizerStatus`
- [x] Route protection in `middleware.ts` (`/dashboard`, `/organizer`, `/admin`)
- [x] Developer → Organizer application flow (apply → pending → admin approval)
- [x] Demo accounts seeded (developer / organizer / admin / pending-organizer)

### Developer Dashboard (`/dashboard/*`)
- [x] Overview with stats
- [x] Profile editor
- [x] Tickets list + detail + QR code
- [x] Favorites
- [x] Notifications (in-app)
- [x] Organizer application form

### Organizer Console (`/organizer/*`)
- [x] Overview with stats + registrations chart
- [x] Event table (create / edit / delete / toggle status)
- [x] Full event form (title, description, dates, pricing, capacity, format, categories, schedule, tags)
- [x] Attendee list + check-in

### Admin Panel (`/admin/*`)
- [x] Platform overview stats
- [x] Organizer approval queue (approve / reject)
- [x] User management + role assignment
- [x] Platform-wide event table
- [x] Category management (create / delete)
- [x] Blog post management (create / edit / delete)

### Backend
- [x] All server actions implemented (events, tickets, favorites, organizer, admin, blog, notifications)
- [x] Event search/filter/sort/paginate centralized in `src/lib/query-events.ts`
- [x] Mongoose models for all 9 entities (User, Event, Category, Speaker, Organizer, Ticket, Favorite, BlogPost, Notification)
- [x] DB connection helper + full CRUD data adapter (`src/lib/db/data.ts`) ready for MongoDB
- [x] Seed script (`npm run db:seed`) and clear script (`npm run db:clear`)

### Design System
- [x] Single fixed dark theme (Tailwind CSS v4 + CSS custom properties)
- [x] Three font families: Fraunces (display), Manrope (body), JetBrains Mono (mono/dates)
- [x] shadcn/ui on Base UI backend (`base-nova` style — `render` prop, not `asChild`)
- [x] Icon serialization pattern (string keys + map, no function props across server/client boundary)
- [x] Responsive layout throughout (mobile-first)

---

## What Needs Improvement

### Bugs / Quick Fixes
- [ ] **Remove `console.log("session: ", session)`** in `src/app/page.tsx:14` — debug log left in
- [ ] **OAuth buttons** on `/login` and `/register` show but silently fail (toast fires) — either wire them up or hide them until configured

### Data Layer
- [ ] **Activate MongoDB** — the entire Mongoose layer (`src/lib/db/data.ts`) is coded but dormant; needs `MONGODB_URI` in `.env.local` and a switch in Server Actions from mock arrays to real DB calls
- [ ] **Remove `src/lib/mock-data.ts`** once DB is live — it's the only thing keeping state in-memory
- [ ] **In-memory state resets on every dev server restart** — impacts testing until DB is wired

### Blog
- [ ] **Plain textarea editor** — blog post body is a raw markdown string with no preview or formatting assistance; should have a rich/MDX editor
- [ ] **No draft/published workflow** — posts go live immediately on save
- [ ] **Featured post is hardcoded** to the first post; should be a flag on the post model

### Notifications
- [ ] **In-app only** — notifications are created (ticket confirmations, reminders) but nothing delivers them via email, SMS, or push
- [ ] **Mark-as-read UX** — the action exists but the unread badge count doesn't always sync correctly

### Organizer Console
- [ ] **Analytics are minimal** — registration chart only; no views, click-through, or conversion data
- [ ] **No attendee export** — no CSV/spreadsheet download of attendee list

### Admin Panel
- [ ] **No event moderation** — no flag/report system, no ability to suspend or hide an event
- [ ] **No user suspension** — role can be changed but no ban/deactivate flow
- [ ] **No bulk actions** on users or events tables

---

## What Still Needs to Be Done

### High Priority
- [ ] **MongoDB integration** — set `MONGODB_URI`, swap actions to use `src/lib/db/data.ts`, verify all flows end-to-end with real DB
- [ ] **OAuth (Google / GitHub)** — add env vars (`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`) and uncomment providers in `src/lib/auth.ts`
- [ ] **Email delivery** — wire Resend (or similar) for ticket confirmations, event reminders, organizer approval notifications
- [ ] **Blog authoring UX** — rich text / MDX editor, draft/publish toggle, featured post flag _(current branch: `feat/blog-authoring`)_

### Medium Priority
- [ ] **Image uploads** — event cover images are URLs today; add Cloudinary (or S3) for organizer-uploaded images
- [ ] **Payment processing** — pricing fields exist but no payment gateway (Stripe / Paddle); paid event registration currently skips payment
- [ ] **Event reviews & ratings** — post-event star ratings and review moderation
- [ ] **Organizer analytics dashboard** — views, registrations over time, revenue breakdown, conversion funnel
- [ ] **Attendee CSV export** for organizers

### Lower Priority / Future
- [ ] **User following** — follow organizers and speakers for a personalized feed
- [ ] **Event certificates** — auto-generate attendance certificates post-event (schema placeholder exists)
- [ ] **Waitlist automation** — auto-promote next waitlisted attendee when a ticket is cancelled
- [ ] **Advanced search** — faceted filters, saved searches, search history
- [ ] **Event sponsorships** — sponsor tiers, sponsor logos on event pages
- [ ] **Custom event templates** — organizer-defined reusable event structures
- [ ] **Test suite** — no test runner configured; add Vitest + Playwright for unit + E2E coverage
- [ ] **CI/CD pipeline** — no GitHub Actions workflow yet

---

## Environment Checklist (Before Production)

```
MONGODB_URI=                  # required — activates real DB
AUTH_SECRET=                  # required — Auth.js secret
AUTH_GOOGLE_ID=               # optional — Google OAuth
AUTH_GOOGLE_SECRET=           # optional — Google OAuth
AUTH_GITHUB_ID=               # optional — GitHub OAuth
AUTH_GITHUB_SECRET=           # optional — GitHub OAuth
RESEND_API_KEY=               # optional — email delivery
CLOUDINARY_URL=               # optional — image uploads
NEXT_PUBLIC_APP_URL=          # required for OAuth callbacks
```
