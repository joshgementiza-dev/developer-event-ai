# Spec: Blog

**Public routes:** `/blog` (list), `/blog/[slug]` (detail)
**Admin routes:** `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]/edit`
**Access:** Public (read); Admin only (write)

---

## Purpose

Editorial content (organizing tips, speaking advice, industry trend pieces) that supports the core product. Satisfies the PRD's "Blog" item under Public MVP scope. A full authoring flow is available to admins via the admin console.

---

## Public: List Page (`/blog`)

First post rendered as a large featured card (cover image + excerpt side-by-side, dominant visual). Remaining posts in a 2-column grid.

Each card shows: cover image, publish date, estimated read time, author avatar + name, title, excerpt, tag chips.

The "featured" post is always the first post returned by `getAllBlogPosts()` — no explicit `featured` flag; ordering is by `publishedAt` descending.

---

## Public: Detail Page (`/blog/[slug]`)

- Author byline: avatar, name, publish date, read time
- Cover image
- Tag chips
- Full body content (`post.content`)

Body is stored as a plain-text / markdown string. **Markdown is not rendered** — content displays as-is. Adding `react-markdown` or `next-mdx-remote` is on the roadmap.

Returns `notFound()` if no post matches the slug.

---

## Admin: Blog Management (`/admin/blog`)

See full spec in [admin-console.md](./admin-console.md#blog-adminblog). Summary:

- Table of all posts with title, author, tags, publish date, and row actions (edit / delete)
- "New post" button → create form
- Delete fires `deleteBlogPostAction(postId)` and revalidates `/blog`

---

## Data Model

```ts
BlogPost {
  id: string
  slug: string               // auto-generated from title, deduped
  title: string
  excerpt: string
  content: string            // markdown string, not rendered
  coverImage: string         // external URL
  tags: string[]
  readTimeMinutes: number
  publishedAt: string        // ISO date string (manual field)
  authorId: string           // ID of the admin User who created the post
  authorName: string         // denormalized from session.user.name at create time
  authorImage: string        // denormalized from session.user.image at create time
}
```

`authorName` and `authorImage` are denormalized at creation time — they are not re-resolved from the `User` record on each read. If the admin's name changes, old post author bylines do not update.

A `BlogPost` Mongoose model exists at `src/lib/db/models/BlogPost.ts` for the future MongoDB migration.

---

## Actions / Mutations

| Action | File | Access | Description |
|--------|------|--------|-------------|
| `createBlogPostAction` | `lib/actions/blog-actions.ts` | admin only | Validates fields, slugifies title, creates post, redirects to `/admin/blog` |
| `updateBlogPostAction` | `lib/actions/blog-actions.ts` | admin only | Validates fields, applies changes, revalidates public routes, redirects |
| `deleteBlogPostAction` | `lib/actions/blog-actions.ts` | admin only | Removes post, revalidates `/blog` and `/admin/blog` |

---

## Not Implemented

- Markdown / rich-text rendering on the detail page (`content` is plain text only)
- Draft / published workflow — posts go live immediately; `publishedAt` is a manual date field
- Featured post flag — the "featured" slot always goes to the most recent post
- No comments, likes, or reader engagement
- No author→user re-linking on update (authorName/authorImage are frozen at create time)
