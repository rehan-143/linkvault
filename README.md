# LinkVault

> Branded short links with real click analytics — built for anyone tired of not knowing who actually clicked.

**Live demo →** _add your deployed URL here after `vercel --prod`_
**Demo login:** `demo@demo.com` / `demo1234` (after running the seed script)

## Features

- Create short links with a custom slug or an auto-generated one
- Real click tracking — no cookies, no fingerprinting, just referrer + timestamp
- Per-link analytics: 14-day trend chart, top referrers, total clicks
- Server-side search, sort (newest / oldest / most-clicked), and pagination
- Pause, edit, or soft-delete any link without losing its click history
- Email/password auth with argon2id hashing and rate-limited signup
- Every async view handles loading, empty, error, and success states

## Tech Stack

Next.js 14 (App Router) · TypeScript (strict) · Prisma · SQLite (dev) /
PostgreSQL (prod) · NextAuth · Tailwind CSS · Zustand · Recharts · Zod

## Quick Start

```bash
git clone https://github.com/rehan-143/linkvault && cd linkvault
cp .env.example .env          # defaults work out of the box for local dev
npm install
npm run db:migrate            # creates prisma/dev.db (SQLite)
npm run db:seed               # demo user + 3 sample links with click history
npm run dev                   # http://localhost:3000
```

Log in with `demo@demo.com` / `demo1234`, or sign up for a fresh account.

## Environment Variables

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | `file:./dev.db` for local SQLite, or a Postgres connection string in production (see below) |
| `AUTH_SECRET` | Session signing secret. Generate with `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Base URL NextAuth uses for callbacks (`http://localhost:3000` locally) |
| `NEXT_PUBLIC_APP_URL` | Base URL used to build the short-link URLs shown in the UI |

## Switching to PostgreSQL (Neon / Supabase) for production

1. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL` to your Postgres connection string.
3. Run `npx prisma migrate dev --name init` to generate a fresh migration for Postgres.

The rest of the codebase is provider-agnostic Prisma — no other changes needed.

## Architecture

See [`docs/architecture.md`](docs/architecture.md) for the data model,
auth/authorization design, and the trade-offs behind them. API endpoints are
documented in [`docs/api.md`](docs/api.md).

## Testing

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit, strict mode
npm run build       # production build (also runs in CI)
```

A note on the current session: this codebase was generated and verified
with `tsc --noEmit` and `next lint` (both pass cleanly). The Prisma client
itself couldn't be generated in the sandboxed environment it was built in,
because engine binaries are fetched from `binaries.prisma.sh`, a domain that
sandbox's network egress didn't allow — this is not a real-world constraint.
Run `npm install && npm run db:migrate` on a normal machine or in CI and it
resolves automatically via `postinstall`. Automated e2e tests (Playwright)
are a natural next addition — see Roadmap.

## Roadmap

- [x] Auth, CRUD, analytics, deploy-ready structure
- [ ] Playwright e2e test for the create-link → click → analytics flow
- [ ] Swap in-memory rate limiter for Upstash Redis in production
- [ ] Bulk actions (select multiple links, bulk pause/delete)
- [ ] Custom domains per link
- [ ] Move to Next.js 15/16 once the team is ready for the async-`params` migration (see note below)

## Known limitations

- **Framework version.** Pinned to Next.js 14.2.35 — the final patched
  release of the 14.x line, which reached end-of-life in October 2025.
  Several since-disclosed advisories are only fully resolved on Next.js 16.
  Upgrading is a deliberate follow-up, not an oversight: Next 15+ makes
  route params (`params`, `searchParams`) asynchronous, which touches every
  dynamic route in this app (`/r/[slug]`, `/dashboard/[id]`, the links API)
  and deserved its own reviewed PR rather than a same-session rewrite.
- **Rate limiting** is in-memory (see `src/lib/rate-limit.ts`) — fine for a
  single instance, not for a multi-instance production deploy.

## Screenshots

_Add screenshots to `docs/screenshots/` and reference them here before
submitting — landing page, dashboard, link analytics, mobile view._

## License

MIT — see [LICENSE](LICENSE).

---

Built for the Digital Heroes Full Stack Developer Trial.
