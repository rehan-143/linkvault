# Case Study: LinkVault

## Problem

Teams sharing links across social, email, and docs lose visibility the
moment a link leaves their control — no idea if anyone clicked, when, or
from where. Generic shorteners (bit.ly-style) solve the "shrink a URL"
problem but gate real analytics behind paid tiers or don't expose it at
all. LinkVault is a from-scratch, self-hosted alternative: full CRUD over
your own links, real click data, no third party in the loop.

## Approach

- **Data model first.** Three tables — `User`, `Link`, `Click` — decided
  before any UI code. A `Link` belongs to exactly one `User`; every `Click`
  belongs to exactly one `Link`. Soft-deleting links (`deletedAt`) instead
  of hard-deleting keeps click history intact for audit purposes even after
  a link is removed from the dashboard.
- **Auth as a first-class concern, not an afterthought.** argon2id password
  hashing, JWT sessions via NextAuth, and — critically — row-level
  authorization on every single API route (`ownerId: session.user.id` in
  every query), enforced server-side, never trusting anything from the
  client.
- **Redirects can't be slow.** The `/r/:slug` route logs the click
  fire-and-forget so a database write never delays the actual redirect the
  visitor is waiting on.
- **Every async view has four states**, not just a happy path: loading
  (skeletons), empty (with a CTA), error (with retry), success. This was
  the single most repeated requirement in the trial brief, so it got
  designed before the visual polish did.
- **SQLite for zero-friction review**, with the schema written to be
  provider-agnostic so swapping to Neon/Supabase Postgres for production is
  a one-line change, documented in the README.

## Trade-offs I accepted

- Rate limiting is in-memory, not Redis — correct for a single instance,
  documented as the first thing to swap for a real multi-instance deploy.
- "Most clicked" sort is computed in application code after a fetch rather
  than in SQL, because it depends on a `_count` aggregate. Fine at the
  scale one user's link list will realistically reach.
- Pinned to Next.js 14.2.35 (the final patched 14.x release) rather than
  migrating to 15/16 in the same session — that migration changes the
  route-params API across every dynamic route in the app and deserved its
  own reviewed PR, not a rushed rewrite. Documented explicitly in the
  README rather than left as a silent gap.

## Result

A working, deployable link shortener with real auth, real analytics, and a
codebase a stranger can clone and run in under five minutes. Live demo and
repo linked in the README.

## What I'd build next

- Playwright e2e coverage for the create → click → analytics loop
- Bulk actions (multi-select pause/delete)
- Team accounts using the `Role` field already in the schema but not yet
  wired into any UI
- Per-link QR codes for the share flow
