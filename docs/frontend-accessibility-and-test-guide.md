# HomeEase Frontend Accessibility and Test Guide

This guide covers customer-facing work in issues #1, #4, #5, #6, and #7. It
sets accessibility and test expectations; API routes and payloads must come
from the module owners before integration.

## Data integrity and interface states

- Do not present invented customers, providers, services, prices, ratings, or
  bookings as live data.
- Data-backed views distinguish loading, populated, genuinely empty, and error
  states. Offer retries only when safe; never turn a request failure into an
  empty or successful result.
- Production data and successful-response fixtures must match a contract
  supplied by the owning module.
- If a contract is unavailable, show an integration-pending state. Do not guess
  routes, fields, status values, or transitions.

## Accessibility expectations

### Structure and navigation

- Use landmarks for the page header, primary navigation, main content, and
  footer. Give navigation landmarks distinct accessible names when there is
  more than one.
- Keep one clear page-level heading and use headings in a logical hierarchy.
- Provide a skip link when the shared application shell is implemented.
- Use links for navigation and buttons for actions. Give each control a
  meaningful accessible name.
- Indicate the current navigation destination both visually and
  programmatically.

### Keyboard and focus

- All actions must be operable with a keyboard. Preserve a visible focus
  indicator and a logical tab order.
- For collapsible navigation, follow the
  [WAI-ARIA disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/);
  use the [menu button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/)
  only for a true menu widget.
- For a menu widget, follow its keyboard pattern. Escape closes it and returns
  focus to the element or context that opened it; do not trap focus unless it
  is a modal dialog.
- After client-side navigation, move focus to the new page heading or announce
  the destination without disrupting normal browser navigation.
- Do not use color, hover, or pointer gestures as the only way to discover or
  operate a control.

### Forms and feedback

- Associate every input with a visible label. Put format guidance next to the
  relevant input and associate it programmatically.
- Identify invalid fields in text as well as visually. Associate field errors
  with their inputs and provide an error summary for forms with multiple
  errors.
- Do not erase entered values when a safe validation or request error occurs.
- Announce status updates without moving focus unnecessarily. Reserve assertive
  alerts for errors that need immediate attention.
- Never display credentials, tokens, or sensitive server details in messages.

### Visual and responsive behavior

- Meet [WCAG 2.2 AA contrast requirements](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html):
  4.5:1 for normal text and 3:1 for large text. Visual information needed to
  identify controls or states, and essential parts of graphics, need 3:1
  against adjacent colors
  ([non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)).
- Respect reduced-motion preferences and do not rely on animation to convey
  essential information.
- Support text enlargement to 200% without loss of content or function
  ([resize text](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)).
  At 320 CSS pixels, content must reflow without two-dimensional scrolling
  unless its meaning or use requires it
  ([reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)).
- Meet the WCAG 2.2 AA target-size minimum of 24 by 24 CSS pixels or an
  applicable exception
  ([target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)).

## Test plan

| Area | Scenarios |
| --- | --- |
| Routes | Home renders; unknown paths offer a working recovery route. |
| Navigation | Keyboard traversal, current-page indication, menu dismissal, focus return, and narrow-screen operation. |
| Account forms | Required-field feedback, error summary, safe server errors, password semantics, and preservation of valid input. |
| Protected views | Signed-out access and signed-in navigation follow the agreed auth contract; do not assume token storage. |
| Profile and booking | Loading, real data, genuine empty results, errors, and safe retries; fixtures match the actual API contract. |
| Responsive layout | Narrow, tablet, and desktop widths; no clipped controls or unintended horizontal scrolling. |
| Accessibility | Landmarks, heading order, names, labels, focus, error associations, status announcements, contrast, and reduced motion. |
| Customer journey | Exercise only real integrations; report missing contracts instead of simulating success. |

## Pull request checklist

- Run the production build and focused tests; add coverage for changed behavior.
- Check responsive layouts, keyboard operation, accessible names, and form
  feedback.
- Use only owner-provided API contracts for successful fixtures. Mark missing
  integrations as pending and never commit credentials or `.env` files.

## Contract handoff checklist

Before integration, confirm the endpoint and method, authentication
requirements, request and response fields, error behavior, and allowed state
transitions with the owner. Leave unspecified items pending.
