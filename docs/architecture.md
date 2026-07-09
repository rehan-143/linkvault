# Architecture

## Data model

```
User 1---* Link 1---* Click
```

- **User** — email/password account, `role` (`ADMIN` | `MEMBER`) reserved for
  future team features. Passwords are hashed with argon2id, never stored or
  logged in plaintext.
- **Link** — a slug → destination mapping, scoped to exactly one owner. Uses
  a soft-delete (`deletedAt`) so click history survives deletion for audit
  purposes, and an `isActive` flag so links can be paused without deleting
  them.
- **Click** — one row per redirect. Denormalized `referrer` and `userAgent`
  captured at request time; no cookies or fingerprinting, so this stays
  simple and privacy-respecting.

Indexes: `Link.slug` (unique, hot path for every redirect), `Link.ownerId`
(dashboard list queries), `Click.linkId` + `Click.createdAt` (analytics
range queries).

## Auth & authorization

NextAuth (Credentials provider) issues a JWT session cookie
(`httpOnly`, `Secure` in production, `SameSite=Lax`). Every API route re-derives
the session server-side with `getServerSession` and scopes all reads/writes
to `ownerId: session.user.id` — a user can never fetch, edit, or delete a
link they don't own, regardless of what ID is in the URL. `middleware.ts`
adds a second layer of defense by redirecting unauthenticated requests away
from `/dashboard/*` before they ever reach a page component.

## Request flow for a redirect

```
GET /r/:slug
   → look up Link by slug (active, not soft-deleted)
   → fire-and-forget: insert a Click row (referrer, user-agent, timestamp)
   → 302 to Link.destination
```

Click logging is fire-and-forget so a slow database write never delays the
visitor's redirect. Analytics reads a 14-day window and buckets it into a
fixed set of day keys so the chart never shows gaps for days with zero
clicks.

## Notable trade-offs

- **SQLite by default.** Zero setup for reviewers — clone, install, seed,
  run. Swap `provider = "sqlite"` for `"postgresql"` in
  `prisma/schema.prisma` and point `DATABASE_URL` at Neon/Supabase for
  production; the rest of the code is provider-agnostic Prisma.
- **"Most clicked" sort is computed in-memory after fetch**, not in SQL,
  because it depends on a `_count` aggregate that SQLite/Prisma can't
  `ORDER BY` directly without a denormalized counter column. Fine at the
  scale a single user's link list will realistically reach; the fix if it
  ever isn't is a `clickCount` column updated alongside each Click insert.
- **Rate limiting is in-memory**, not Redis-backed. It resets on redeploy
  and doesn't share state across serverless instances. Documented in
  `src/lib/rate-limit.ts` with the exact swap-in (`@upstash/ratelimit`) for
  a real production deployment.
