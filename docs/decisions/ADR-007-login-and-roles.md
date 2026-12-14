# ADR-007: Login methods are separate from roles

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

Tixora has exactly three roles (attendee, organizer, owner) and three login methods (BankID via Signicat,
Google, email magic link). Recruiters must always be able to try the demo. Organizers who verify with BankID
get a "Verified with BankID" badge. Norwegian national ID numbers are sensitive personal data.

## Decision

- **The account decides the role, not the login method.** Any method signs you in to the same account.
- **One account, several login methods,** linked only when the email is verified.
- **Methods:** email magic link first, then Google (OIDC), then BankID through Signicat (OIDC), in that
  build order (M5).
- **National ID numbers are never stored.** From BankID we keep only the provider's stable subject ID and a
  `verifiedWithBankId` flag.
- **Sessions:** server-side sessions in the database, referenced by an `httpOnly`, `Secure`, `SameSite` cookie.
  CSRF protection on every write, rate limits on login.
- **Owner:** BankID, or email plus a one-time code from an authenticator app (TOTP).
  The demo owner account is the one exception and signs in by email only, so recruiters can try it. This is
  acceptable because the site sells no real tickets (Stripe test mode) and holds only demo data.
- **Demo accounts** for all three roles use email, so they work without BankID test users.
- Guests can buy tickets before accounts exist; orders are linked to an account by verified email (Q-010).

## Alternatives considered

- **A role per login method** (e.g. BankID = organizer): simpler at first, but breaks as soon as one person uses two methods.
- **JWTs in local storage:** no session table, but tokens can't be revoked and are exposed to XSS.

## Consequences

- One `User` with many `LoginMethod` rows; roles live on the user.
- Linking needs a verified email, so unverified Google or email accounts can't take over another account.
- BankID is the slowest to set up (external test environment), so it is built last and can be cut to a
  documented stub (plan: cut order).
