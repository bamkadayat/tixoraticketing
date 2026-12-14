# ADR-008: Flat design system with fixed tokens

Status: Accepted (2026-12-14)
Date: 2026-12-14

## Context

Many agents build screens in parallel. Without fixed rules each one would pick its own colours, shadows and
spacing, and the product would look inconsistent. The mockups (`docs/product/mockups/`) use a flat style:
navy surfaces, orange actions, ticket-shaped cards. Accessibility (WCAG 2.1 AA) is part of done.

## Decision

- **Fixed tokens** in the Tailwind config, exactly as listed in R-DESIGN: `primary` navy, `action` orange,
  `amber`, `blue`, `blue-dark`, `sky`, `mist`, grays, status colours and their soft backgrounds
  (`success-soft`, `warning-soft`, `danger-soft`, Q-025).
- **No gradients and no box shadows.** Depth comes from solid blocks, 1px borders and spacing.
- **Fonts:** Outfit for headings, Inter for body text, loaded with `next/font`.
- **Contrast rules are part of the tokens:** `action` and `amber` backgrounds always use `primary` text.
- **Shared look lives in F0 components** (`TicketCard`, `Perforation`, `AccentHeading`, …). Features use them
  and never restyle them.
- **Enforced by CI:** a check fails the build on `gradient` or `shadow` in the web app (F0-AC3, plan CI section).

## Alternatives considered

- **shadcn/ui defaults:** fast, but shadowed and generic; it would not match the mockups.
- **A full design-token pipeline (Style Dictionary, Figma variables):** more than a solo project needs.

## Consequences

- Screens built by different agents look like one product.
- A new colour or effect needs a decision first, not a one-off in a feature (R-DESIGN-1).
- The ticket perforation must be built from plain elements, since gradients are not allowed.
- shadcn components need their shadows turned off once, in F0.
