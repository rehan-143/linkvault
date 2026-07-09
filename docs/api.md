# API Reference

All routes except `POST /api/auth/signup` and `GET /r/:slug` require an
authenticated session (NextAuth JWT cookie). Unauthenticated requests get
`401`. All mutations are authorized at the row level — a user can only ever
act on links they own.

## Auth

### `POST /api/auth/signup`
Create an account.

| Field | Type | Notes |
|---|---|---|
| name | string | 2–80 chars |
| email | string | valid email, unique |
| password | string | 8–72 chars |

Returns `201 { user: { id, name, email } }` or `400/409` with `{ error }`.
Rate-limited to 5 attempts / 15 min per IP.

### `POST /api/auth/[...nextauth]` (sign in), etc.
Standard NextAuth Credentials-provider endpoints — see `src/lib/auth.ts`.

## Links

### `GET /api/links`
List the signed-in user's links.

| Query param | Type | Default |
|---|---|---|
| q | string | — (search slug/destination/title) |
| sort | `newest` \| `oldest` \| `most-clicked` | `newest` |
| page | number | 1 |
| pageSize | number | 25 (max 100) |

Returns `{ links: LinkWithCount[], pagination }`.

### `POST /api/links`
Create a link. Body: `{ destination, slug?, title? }` — `slug` is
auto-generated if omitted. Returns `201 { link }`. Rate-limited to 30/min
per user.

### `GET /api/links/:id`
Fetch one owned link. `404` if not found or not owned.

### `PATCH /api/links/:id`
Update `{ destination?, title?, isActive? }`. Returns the mutated record.

### `DELETE /api/links/:id`
Soft-deletes the link (`deletedAt` set). Click history is preserved.

### `GET /api/links/:id/analytics`
Returns `{ totalClicks, series: { date, count }[], referrers: { referrer,
count }[] }` for the last 14 days.

## Public redirect

### `GET /r/:slug`
No auth required. Logs a click, then `302`s to the destination. Unknown or
inactive slugs redirect to `/not-found-link`.
