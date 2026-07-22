# Spec: Speakers

**Routes:** `/speakers` (list), `/speakers/[slug]` (detail) — `src/app/speakers/`
**Access:** Public

## List page
Card grid: avatar, name, title/company, GitHub/X presence indicators (icons only, not links), event count. Links to detail.

## Detail page
Profile header (avatar, name, title @ company, GitHub/X/website links — actual `<a>`s here, opening in a new tab), bio, and a grid of every event the speaker is attached to (`speaker.eventIds`, resolved against the full `events` array — **not** filtered to `published` only, unlike the main listing/category pages).

## Data sources
`speakers` array. `speaker.eventIds` is backfilled once at module load in `mock-data.ts` from `events[].speakerIds` (the relationship is authored on the `Event` side; `Speaker.eventIds` is derived, not hand-maintained).

## Actions / mutations
None beyond the shared `FavoriteButton` on each `EventCard` in the "speaking at" grid.
