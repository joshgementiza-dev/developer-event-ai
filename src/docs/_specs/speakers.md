# Spec: Speakers

**Routes:** `/speakers` (list), `/speakers/[slug]` (detail)
**Access:** Public

---

## Purpose

Public directory of speakers who are attached to events on the platform. Links from event detail pages (schedule and speaker cards) point here.

---

## List Page (`/speakers`)

Card grid. Each card: avatar, name, title @ company, GitHub/X presence indicators (icon badges only — not clickable links on the list page), event count. Links to `/speakers/[slug]`.

---

## Detail Page (`/speakers/[slug]`)

### Profile Header
Avatar, name, title @ company, social links as actual `<a>` tags (GitHub, X/Twitter, personal website) opening in a new tab.

### Bio
Full speaker biography.

### Speaking At
Grid of every event the speaker is attached to, resolved from `speaker.eventIds`. **Not filtered to `published` only** — unlike the main events listing and category pages, this shows all events the speaker is linked to regardless of status. This means draft or completed events appear here.

Returns `notFound()` if no speaker matches the slug.

---

## Data Sources

- `getAllSpeakers()` — full speaker list
- `speaker.eventIds` — backfilled once at module load from `events[].speakerIds`. The relationship is authored on the `Event` side; `Speaker.eventIds` is derived, not hand-maintained

---

## Actions / Mutations

None beyond the shared `FavoriteButton` on each `EventCard` in the "Speaking at" grid.

---

## Not Implemented

- No speaker profile editing (speakers are seeded data only; no UI for speakers to claim or edit their profile)
- No speaker-follow feature
- List page social icons are non-clickable indicators only; full links appear only on the detail page
