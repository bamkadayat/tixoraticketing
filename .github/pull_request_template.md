## Feature

ID and name: <!-- e.g. F4 – Checkout -->
Brief: <!-- docs/features/F4-checkout.md -->
Mockup: <!-- e.g. 05, 06, 07 -->
Part of: #<!-- parent issue -->
Closes: #<!-- slice issue -->
Agent: <!-- web-agent, api-agent, foundation-agent or human -->

## What changed

<!-- 3–6 bullets -->

## Traceability

Acceptance criteria covered: <!-- e.g. F4-AC1–AC6. Name any that are not covered and why. -->
Tests written: <!-- e.g. F4-T1–T6 -->
Open questions followed: <!-- e.g. Q5 (default used). "None" if none. -->

## Screenshots

<!-- mobile (360 px) and desktop (1280 px) -->

## Checklist

- [ ] Only files listed under "Owns" in the brief are changed (`git diff --stat main`)
- [ ] No imports from other features
- [ ] Only design tokens; no gradients, no box shadows
- [ ] Components ≤ 100 lines, files ≤ 150 lines, functions under ~40 lines
- [ ] No unused code; `pnpm knip` passes
- [ ] No new dependency, or it is approved and listed under "Requests for shared changes" (R-DEP)
- [ ] Loading, empty and error states
- [ ] Keyboard only: everything reachable and usable, focus visible
- [ ] Screen reader: headings, labels and live regions checked
- [ ] `pnpm test`, `pnpm typecheck`, `pnpm lint` pass

## Requests for shared changes

<!-- New shared components, types, API methods or dependencies this feature needs. "None" if none. -->

## Notes for reviewer

<!-- Trade-offs, open questions -->
