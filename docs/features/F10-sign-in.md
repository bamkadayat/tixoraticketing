# F10 – Sign in

| | |
| --- | --- |
| **Agent** | web-agent (slice issues labelled `area:web`) |
| **Branch** | `feat/F10-<issue>-<slug>`, one per slice |
| **Route** | `/sign-in` |
| **Mockup** | [00](../product/mockups/attendee/00-sign-in.png) |
| **Role** | everyone |
| **Depends on** | F0 |

## Goal

Every role signs in quickly with the method they prefer: BankID, Google or an email link.

## Owns

- `apps/web-app/src/features/sign-in/**`
- `apps/web-app/src/app/sign-in/**`

## Uses (from F0)

- API: `signIn(method)`, `requestMagicLink(email)`, `getSession()`
- Components: `VerifiedBadge`, `ErrorState`

## What to build

1. I choose **Continue with BankID**, **Continue with Google**, or enter my email to get a one-time link.
2. After sending the link I see "Check your inbox" with my address and a "Use another method" button.
3. After signing in I go back to the page I came from (`?next=/events/123/checkout`), or to my role's home:

   | Role | Home |
   | --- | --- |
   | attendee | `/tickets` |
   | organizer | `/organizer` |
   | owner | `/owner/operations` |

4. As an organizer I see that BankID gives a "Verified with BankID" badge on my events.

## Acceptance criteria

- **F10-AC1** Until M5 the buttons call the mock (`signIn("bankid" | "google")`). Real OIDC redirects come in M5.
- **F10-AC2** Email is validated on submit with a linked error. The send button is disabled while
  pending and can't send twice. A resend link appears after 30 seconds.
- **F10-AC3** Errors from `?error=cancelled|expired|unavailable` show a clear message in `role="alert"` above the options.
- **F10-AC4** `next` accepts only relative paths on this site (no open redirects).
- **F10-AC5** The page says the national ID number is never stored, and links to terms and privacy.
- **F10-AC6** Works at 360 px with full-width buttons. No gradients or shadows.

## Tests

- **F10-T1** Each button calls the right method (AC1)
- **F10-T2** Email validation and the "Check your inbox" state (AC2)
- **F10-T3** `next` redirect, and external URLs rejected (AC4)
- **F10-T4** Error message from the query string (AC3)

## Related work

The real sign-in backend (OIDC, magic links, sessions) is a `B#` brief for the api-agent (M5).

## Out of scope

Real OIDC and magic-link backend (M5), owner second-factor setup screen (M5).
