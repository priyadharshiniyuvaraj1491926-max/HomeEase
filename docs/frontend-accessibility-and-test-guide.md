# HomeEase Frontend Accessibility and Test Guide

This guide records shared expectations for the customer-facing frontend work in
issues #1, #4, #5, #6, and #7. It is an implementation guide, not an API
contract. Authentication, profile, service, and booking fields or responses
must come from the corresponding module owners before integration.

## Data integrity and interface states

- Never present invented customers, providers, services, prices, ratings, or
  bookings as live content.
- A data-backed view must distinguish loading, successful content, a genuine
  empty result, and a recoverable error.
- When a request fails, explain the problem in plain language and provide a
  retry action when retrying is safe. Do not turn a failure into an empty or
  success-shaped response.
- Production screens must use the agreed API contract. Test fixtures for a
  successful response must match a contract supplied by the owning module.
- Until a required contract is available, show an explicit integration-pending
  state rather than guessing routes, fields, status values, or behavior.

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
- Menus must open and close with their documented keyboard controls, return
  focus to their trigger when closed, and not trap focus unless they are a
  modal dialog.
- When navigation changes the page, move focus to the new page heading or
  provide an equivalent announcement without disrupting normal browser
  navigation.
- Do not use color, hover, or pointer gestures as the only way to discover or
  operate a control.

### Forms and feedback

- Associate every input with a visible label. Put format guidance next to the
  relevant input and associate it programmatically.
- Identify invalid fields in text as well as visually. Associate field errors
  with their inputs and provide an error summary for forms with multiple
  errors.
- Do not erase entered values when a safe validation or request error occurs.
- Announce asynchronous status updates to assistive technology without moving
  focus unnecessarily. Reserve assertive alerts for errors that need immediate
  attention.
- Never display credentials, tokens, or sensitive server details in messages.

### Visual and responsive behavior

- Meet WCAG 2.2 AA contrast requirements for text and meaningful controls.
- Respect reduced-motion preferences and do not rely on animation to convey
  essential information.
- Keep content usable at 200% zoom and narrow viewport widths; avoid
  horizontal page scrolling at 320 CSS pixels except for content that
  inherently requires two-dimensional layout.
- Ensure interactive targets meet WCAG 2.2 AA target-size requirements or an
  applicable documented exception.

## Test plan

| Area | Scenarios to verify |
| --- | --- |
| Routes and page boundaries | Home route renders; unknown routes offer a working recovery path; navigation preserves expected browser behavior. |
| Shared navigation | Keyboard-only traversal, current-page indication, menu open/close, focus return, and narrow-screen operation. |
| Account forms | Required-field feedback, accessible error summary, safe server-error display, password field semantics, and preservation of valid input after recoverable errors. |
| Protected account views | Signed-out access state and signed-in navigation follow the agreed authentication contract; do not assume token or session storage behavior. |
| Profile and booking views | Loading, real populated data, true empty results, request errors, and safe retry behavior; populated fixtures must follow the actual API contract. |
| Responsive presentation | Check representative narrow, tablet, and desktop widths; verify no clipped controls, unreadable content, or unintended horizontal scrolling. |
| Accessibility | Verify landmarks, heading order, accessible names, labels, focus visibility, error associations, status announcements, contrast, and reduced-motion behavior. |
| Customer journey smoke test | Exercise only flows supported by available real integrations; report unavailable backend contracts as blockers rather than simulating success. |

## Pull request checklist

- Run the production build and the focused tests for changed behavior.
- Include a test for a new or corrected user-visible behavior where practical.
- Review the changed screens at narrow and wide viewport widths.
- Test keyboard operation and inspect accessible names and form feedback.
- Confirm any successful API fixtures reflect an owner-provided contract.
- Document unavailable integrations clearly; never add credentials or `.env`
  files.

## Contract handoff checklist

Before connecting a screen to an API, record the information supplied by its
owner: endpoint and method, authentication requirements, request fields,
response fields, error behavior, and any allowed state transitions. Unknown
items remain blockers; this guide intentionally defines none of them.
