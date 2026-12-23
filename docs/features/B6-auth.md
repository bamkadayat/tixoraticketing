# B6 – Sign-in backend

| | |
| --- | --- |
| **Agent** | api-agent (`area:api`, `area:db`); foundation-agent for the contract and `@/lib/api` (`area:shared`) |
| **Branch** | `feat/B6-<issue>-<slug>`, one per slice |
| **Routes** | `/api/v1/auth/*`, `/api/v1/me/*` |
| **Depends on** | B1–B5 |
| **Decisions** | ADR-007, Q-010, Q-035, Q-045, Q-046, Q-052, Q-053, R-DB, R-MIG |
| **Dependency to request** | `openid-client` (Google OIDC; check the latest with `pnpm view openid-client version`). Mailgun is called with `fetch`, no SDK. |

## Goal

Everyone signs in with an email link or Google and stays signed in with a server-side session. An account
starts as an attendee, becomes an organizer by creating an organizer profile, and sees its orders in My tickets.

## Owns

- `apps/api-server/src/modules/auth/**`, `apps/api-server/src/modules/me/**`
- New migrations in `packages/db/prisma/migrations/` and the seed's demo accounts

## What to build

1. **Data (additive, R-MIG):** `User` (email unique and lower-cased, name, role, emailVerifiedAt),
   `LoginMethod` (user, `google` | `email`, provider subject; unique per provider and subject),
   `Session` (user, SHA-256 of the token, createdAt, lastSeenAt, expiresAt; the raw token never stored),
   `MagicLinkToken` (email, SHA-256 of the token, `next`, expiresAt, usedAt), and `Organizer.userId`
   (nullable, unique).
2. **Roles (Q-052):** one `role` per user, cumulative: an organizer can do everything an attendee can, the owner
   everything. New users are `attendee`. Emails in `OWNER_EMAILS` are `owner` on every sign-in.
3. **Sessions:** 32 random bytes, base64url, in the cookie `tixora_session`: `HttpOnly`, `SameSite=Lax`,
   `Secure` in production, `Path=/`, `Domain` from `COOKIE_DOMAIN` (`billett.bamtechs.com` in production,
   unset locally, where ports share cookies). 30 days, sliding. The web app's server forwards the cookie to the
   API on its own calls (Q-053).
   - `GET /auth/session` returns the contract's `User` or `null`.
   - `POST /auth/sign-out` deletes the session row and clears the cookie.
4. **Email link:** `POST /auth/email` `{ email, next? }` always answers `204`, also for unknown emails (no
   account probing). The link is `API_ORIGIN/api/v1/auth/email/verify?token=…`, valid 15 minutes, single use.
   Verify creates the user on first use, marks the email verified, starts a session and redirects to
   `WEB_ORIGIN + next` (relative paths only) or the role's home. Expired or used links redirect to
   `/sign-in?error=expired`.
   - Sender: Mailgun's HTTP API (`MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `MAILGUN_REGION` = `eu` | `us`,
     `MAIL_FROM`). Without `MAILGUN_API_KEY` (local, tests) the link is written to the API log instead.
   - Plain, short email in English: the link, the 15 minutes, "ignore this if it wasn't you". No tracking.
5. **Google:** `GET /auth/google/start?next=` redirects to Google (OIDC code flow with PKCE, `state` and
   `nonce` in a short-lived signed cookie); `GET /auth/google/callback` checks them, requires
   `email_verified`, then finds the user by Google subject, else by verified email (linking the method,
   ADR-007), else creates one. `cancelled` and `unavailable` errors redirect to `/sign-in?error=…`.
   Settings: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; the redirect URI is `API_ORIGIN/api/v1/auth/google/callback`.
6. **Demo sign-in (Q-053):** `POST /auth/demo` `{ role }` signs in to the fixed demo account for that role
   (seeded, demo data only, emails on `example.no`). Only when `DEMO_SIGN_IN=true`; `NOT_FOUND` otherwise.
7. **Become an organizer (Q-052):** `POST /me/organizer` `{ name }` (signed in) creates an unverified
   `Organizer` for the user and raises the role to `organizer`; idempotent.
8. **My orders (Q-045, Q-010):** `GET /me/orders` returns paid orders whose buyer email equals the user's
   verified email, newest first, keyset-paginated.
9. **Protection:** writes with the session cookie must come with an `Origin` equal to `WEB_ORIGIN` or
   `API_ORIGIN` (CSRF). Rate limits: `POST /auth/email` 5 per email and 20 per IP per 15 minutes; demo
   sign-in 30 per IP per 15 minutes. `429 RATE_LIMITED` with `Retry-After`.

## Acceptance criteria

- **B6-AC1** An email link signs in once; a second use, an expired link or a forged token does not.
- **B6-AC2** Google sign-in with a verified email signs in to the same account as that email's link.
- **B6-AC3** The cookie is `HttpOnly`, `SameSite=Lax`, `Secure` in production; the database holds only token hashes.
- **B6-AC4** `next` accepts only relative paths on the web app.
- **B6-AC5** `OWNER_EMAILS` decides the owner role; nothing else grants it.
- **B6-AC6** A signed-in user sees only orders bought with their own verified email.
- **B6-AC7** Demo sign-in works only with `DEMO_SIGN_IN=true` and only for the seeded demo accounts.

## Tests

Mailgun and Google are replaced at the HTTP boundary (local fakes); our code is not mocked.

- **B6-T1** Email link: first use signs in, second use and expiry fail (AC1)
- **B6-T2** Google callback rejects a wrong `state` or `nonce` and an unverified email; links by verified email (AC2)
- **B6-T3** Cookie flags, and only hashes in the database (AC3)
- **B6-T4** `next` with an external URL falls back to the role's home (AC4)
- **B6-T5** Owner role only from `OWNER_EMAILS`; `POST /me/organizer` raises attendee to organizer (AC5)
- **B6-T6** `GET /me/orders` returns only the user's orders (AC6)
- **B6-T7** Demo sign-in off by default (AC7)
- **B6-T8** Rate limit answers `429` on the sixth link for one email (item 9)

## Slices

1. `area:shared` – contract: `sessionUserSchema`, `emailSignInRequestSchema` `{ email, next? }`, demo role,
   the existing `RATE_LIMITED` and `NOT_AUTHENTICATED` (Q-002) error codes; `requestMagicLink(email, next?)` in the web contract.
2. `area:db` – schema and migration (item 1), demo accounts in the seed.
3. `area:api` – sessions, `GET /auth/session`, sign-out, origin check (items 3, 9).
4. `area:api` – email link and Mailgun sender (item 4).
5. `area:api` – Google (item 5).
6. `area:api` – demo sign-in, become an organizer, my orders (items 6–8).
7. `area:shared` – `@/lib/api` on the real auth endpoints, cookie forwarding, the navbar's account menu.
8. `area:web` – F10 on the real API with demo buttons; F5 My tickets from `GET /me/orders`.

## Out of scope

Profile and sign-in-method pages, organizer verification screen (owner), account deletion, emailing tickets.
