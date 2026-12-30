# Accessibility QA matrix

| Area | Manual check | Expected result |
|---|---|---|
| Keyboard | Navigate links, inputs, buttons, and selects using Tab and Shift+Tab | Focus order follows the visual reading order. |
| Focus | Move focus through interactive controls | Focus indicator remains clearly visible. |
| Forms | Inspect every input for an associated label | Each field has a programmatic and visible label. |
| Errors | Submit invalid form values | Error text is understandable and announced through an appropriate live region. |
| Status | Trigger loading, empty, and success states | Status changes are exposed to assistive technology. |
| Headings | Review page heading structure | Each page has one clear primary heading and a logical hierarchy. |
| Links | Review link purpose out of context | Link text describes its destination or action. |
| Responsive | Test narrow mobile and wide desktop viewports | Content remains readable without unintended horizontal scrolling. |
| Motion | Enable reduced-motion preference | Non-essential animation and transitions are minimized. |
| Contrast | Check text, controls, and focus indicators | Contrast meets the project's chosen WCAG target. |

## Test evidence

For each issue, record the route, viewport, browser, assistive technology if used, reproduction steps, expected behavior, and observed behavior. Do not mark a check complete without performing it.
