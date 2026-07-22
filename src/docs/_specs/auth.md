# Spec: Authentication

**Routes:** `/login`, `/register` — `src/app/login/page.tsx`, `src/app/register/page.tsx`
**Access:** Public (redirects away are the caller's job — these pages don't self-redirect an already-logged-in user)

## Shell
Both pages share `AuthShell` (`components/auth/auth-shell.tsx`) — a two-column layout: left panel (hidden below `lg`) with brand, headline, and a 3-item feature list; right column with the form. Both also render `OAuthButtons` (Google/GitHub — currently show a "not configured" toast on click rather than doing anything, see below) above a divider and the actual form.

## Login
`LoginForm` (client) uses `useActionState(loginAction, ...)`. `loginAction` (`lib/actions/auth-actions.ts`) calls Auth.js's `signIn("credentials", { email, password, redirectTo: callbackUrl })` server-side; on `AuthError` returns `{ error }` for the form to display, otherwise Auth.js handles the redirect. `callbackUrl` comes from the `?callbackUrl=` query param (set by middleware/pages redirecting unauthenticated users here) and defaults to `/dashboard`.

`DemoAccounts` panel lists the three seeded role accounts and the shared demo password; clicking an email copies it to the clipboard.

## Register
`RegisterForm` (client) uses `useActionState(registerAction, ...)`. `registerAction`:
1. Validates name/email/password (min 8 chars) are present.
2. Calls `registerUser()` in `lib/mock-auth-store.ts`, which rejects if the email already exists, otherwise pushes a new `User` (`role: "developer"`, `organizerStatus: "none"`, a generated DiceBear avatar) into `mock-data.ts`'s `users` array and records the password in an in-memory `Map` keyed by email.
3. Immediately signs the new user in and redirects to `callbackUrl` (defaults to `/dashboard`, or `/dashboard/organizer-application` if the register page was reached via `?role=organizer`, e.g. from the "Become an organizer" links).

`?role=organizer` also changes the page's headline/subtitle copy but does **not** set any field on the created user — it only affects the post-signup redirect destination, and the applicant still has to submit the organizer application form themselves (see [developer-dashboard.md](./developer-dashboard.md)).

## Session shape
See `src/types/next-auth.d.ts` and [architecture.md](../architecture.md#auth) — `role` and `organizerStatus` are both on the session/JWT.

## Not implemented
- Google/GitHub buttons are non-functional (toast only); no real OAuth apps configured. See `lib/auth.ts` for where to add `AUTH_GOOGLE_ID`/`AUTH_GITHUB_ID` etc. and uncomment the providers.
- No password reset / email verification flow.
- Registered accounts and their passwords live only in server memory (`mock-auth-store.ts`) — they don't survive a restart, unlike nothing (there's no persistence anywhere in this app yet).
