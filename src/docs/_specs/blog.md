# Spec: Blog

**Routes:** `/blog` (list), `/blog/[slug]` (detail) — `src/app/blog/`
**Access:** Public

## Purpose
Editorial content (organizing tips, speaking advice, industry trend pieces) — supporting content, not core product functionality. Satisfies the PRD's "Blog" item under Public MVP scope.

## List page
First post rendered as a large featured card (image + excerpt side-by-side); remaining posts in a 2-column grid. Each shows publish date, read time, title, excerpt, author.

## Detail page
Author byline (avatar, name, date, read time), cover image, body content, tag chips. Body is rendered from two plain-text fields (`content` + `excerpt`) with no rich text/markdown rendering — see "Not implemented" below.

## Data sources
`blogPosts` array in `mock-data.ts` (4 seeded posts). A `BlogPost` Mongoose model exists (`src/lib/db/models/BlogPost.ts`) for a future migration, with an `authorId` reference — the mock data instead stores `authorName`/`authorImage` directly (denormalized) since there's no join step to a `User`.

## Actions / mutations
None — no comments, likes, or admin-side authoring UI exists yet (admin console has no "Blog" section).

## Not implemented
No markdown/rich-text rendering, no author→user linking, no CMS/authoring flow — content is hardcoded in `mock-data.ts`.
