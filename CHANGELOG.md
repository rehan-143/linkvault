# Changelog

All notable changes to this project are documented here.
Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2026-07-09

### Added
- Email/password auth (argon2id hashing, NextAuth JWT sessions, rate-limited
  signup).
- Full CRUD for short links: create (custom or auto-generated slug), list
  with server-side search/sort/pagination, edit, pause/activate, soft
  delete.
- Public redirect route (`/r/:slug`) with fire-and-forget click logging.
- Per-link analytics dashboard: 14-day click trend chart, top referrers,
  total clicks.
- Row-level authorization on every API route — a user can only ever touch
  their own links.
- Loading, empty, error, and success states across every async view.
- Responsive UI down to 320px, keyboard-navigable, WCAG AA contrast.
- CI pipeline: lint, typecheck, Prisma migrate, build on every push.
