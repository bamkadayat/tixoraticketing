# ADR-007: Login methods are separate from roles

Status: Accepted (2026-12-14), amended 2026-12-15 by Q-035 (BankID dropped) and 2026-12-23 by Q-052 (self-serve organizers, cumulative roles) and Q-053 (demo buttons)
Date: 2026-12-14

## Context

Tixora has exactly three roles (attendee, organizer, owner) and two login methods: Google and email magic
link. Sign-in must be easy, and recruiters must always be able to try the demo. BankID was planned as a third
method and dropped (Q-035): it needs a broker contract and works only for people with a Norwegian bank ID.

## Decision

- **The account decides the role, not the login method.** Any method signs you in to the same account.
- **One account, several login methods,** linked only when the email is verified.
- **Methods:** email magic link first, then Google (OIDC), in that build order (M5).
- **Verified organizer:** the owner switches on `Organizer.verified` after reviewing an organizer; it shows
  the "Verified organizer" badge. No national ID numbers are ever handled.
- **Sessions:** server-side sessions in the database, referenced by an `httpOnly`, `Secure`, `SameSite` cookie.
  CSRF protection on every write, rate limits on login.
- **Owner:** the same methods, no extra step. The owner role is given only to emails on a server allowlist
  (`OWNER_EMAILS`); signing in with Google lets the Google account's 2-step verification protect it. The demo
  owner account signs in by email, so recruiters can try it. This is acceptable because the site sells no
  real tickets (Stripe test mode) and holds only demo data.
- **Demo accounts** for all three roles are reached with demo buttons on the sign-in page (Q-053).
- **Becoming an organizer** is self-serve; roles are cumulative (Q-052).
- Guests can buy tickets before accounts exist; orders are linked to an account by verified email (Q-010).

## Alternatives considered

- **A role per login method** (e.g. Google = organizer): simpler at first, but breaks as soon as one person uses two methods.
- **JWTs in local storage:** no session table, but tokens can't be revoked and are exposed to XSS.
- **BankID through Signicat** (first plan): strong identity, but a broker contract, a test environment and
  Norwegian users only. Dropped (Q-035).
- **Owner second factor from an authenticator app (TOTP):** stronger, but an extra setup screen and codes
  for a one-person demo. Dropped for the allowlist plus Google 2-step (Q-035).

## Consequences

- One `User` with many `LoginMethod` rows; roles live on the user.
- Linking needs a verified email, so unverified Google or email accounts can't take over another account.
- Owner access depends on the allowlist and the owner's own Google security, not on a factor we build.
