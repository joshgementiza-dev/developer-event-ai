# Spec: Authentication

**Routes:** `/login`, `/register`
**Files:** `src/app/login/page.tsx`, `src/app/register/page.tsx`
**Access:** Public

---

## Purpose

Credential-based login and registration. OAuth (Google/GitHub) buttons are present in the UI but non-functional pending environment variable configuration.

---

## Shared Shell

Both pages use `AuthShell` (`components/auth/auth-shell.tsx`) — a two-column layout: left panel (hidden below `lg`) with brand identity, headline, and a 3-item feature list; right column with `OAuthButtons` above a divider and the actual form below.

---

## Login (`/login`)

**Component:** `LoginForm` (client)
**Hook:** `useActionState(loginAction, ...)`

`loginAction` (`lib/actions/auth-actions.ts`) calls Auth.js's `signIn("credentials", { email, password, redirectTo: callbackUrl })` server-side. On `AuthError` it returns `{ error }` for inline display; on success Auth.js handles the redirect itself. `callbackUrl` is read from the `?callbackUrl=` query param (set by middleware when redirecting unauthenticated users) and defaults to `/dashboard`.

`DemoAccounts` panel (`components/auth/demo-accounts.tsx`) lists the three seeded role accounts and their shared demo password. Clicking an email/password cell copies it to the clipboard via `navigator.clipboard`.

---

## Register (`/register`)

**Component:** `RegisterForm` (client)
**Hook:** `useActionState(registerAction, ...)`

`registerAction` flow:
1. Validates name/email (required) and password (min 8 chars).
2. Calls `registerUser()` in `lib/mock-auth-store.ts`, which rejects with `{ error: "email-taken" }` if the email is already registered, otherwise creates a new `User` (`role: "developer"`, `organizerStatus: "none"`, DiceBear avatar) and stores the bcrypt-hashed password.
3. Immediately signs in the new user and redirects to `callbackUrl` — defaults to `/dashboard`, or `/dashboard/organizer-application` when the page was reached via `?role=organizer` (e.g. from "Become an organizer" links on the organizer directory).

`?role=organizer` changes headline/subtitle copy only — it does **not** auto-set any field on the created user. The applicant must still submit the organizer application form separately.

---

## OAuth Buttons

**Component:** `components/auth/oauth-buttons.tsx`

Google and GitHub buttons render and are clickable but currently show a "not configured" toast. Providers are defined in `src/lib/auth.ts` (commented out) and will activate once `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET` are added to `.env.local`.

---

## Route Protection (Middleware)

`src/middleware.ts` is **fully active**. It runs on every request matching `/dashboard/:path*`, `/organizer/:path*`, `/admin/:path*`:

1. **Auth check** — unauthenticated users are redirected to `/login?callbackUrl=<pathname>`.
2. **Role guard** — `/organizer/*` requires `role === "organizer"` or `"admin"`; `/admin/*` requires `role === "admin"`. Any mismatch redirects to `/dashboard`.

---

## Session Shape

JWT carries `id`, `role` (`"developer" | "organizer" | "admin"`), and `organizerStatus` (`"none" | "pending" | "approved" | "rejected"`). See `src/types/next-auth.d.ts`.

`role` controls which dashboard/routes a user can reach. `organizerStatus` tracks the developer→organizer approval workflow independently — they are two separate concerns kept in sync only at the approve/reject action.

---

## Seeded Demo Accounts

| Email | Role | organizerStatus |
|-------|------|-----------------|
| `developer@devevents.dev` | developer | none |
| `organizer@devevents.dev` | organizer | approved |
| `admin@devevents.dev` | admin | none |
| `sam@devevents.dev` | developer | pending |

Shared demo password is shown on the `/login` page.

---

## Not Implemented

- Google/GitHub OAuth (env vars not set; buttons show toast only)
- Password reset / forgot-password flow
- Email verification on registration
- Accounts and passwords persist only in server memory (`mock-auth-store.ts`) until MongoDB is wired
