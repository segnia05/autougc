---
name: elite-ui-ux-and-design-systems
description: Design product interfaces for clarity, accessibility, and complete loading, empty, error, and success states. Use when building screens, components, design tokens, interaction, or accessibility.
---

# 05 — Product UI/UX and Design Systems

## Product design standard
Design for clarity, trust, speed, accessibility, and task completion. A premium interface is not merely visual polish: it reduces cognitive load and makes important actions predictable.

## Before designing
Understand:
- User persona and job-to-be-done.
- Primary conversion or task.
- User knowledge level and context.
- Critical path and likely failure points.
- Responsive contexts and accessibility needs.
- Brand attributes and existing visual language.

## Design system
Establish tokens for:
- Color roles and contrast.
- Typography scale and line heights.
- Spacing and layout.
- Radius, borders, elevation, and focus rings.
- Breakpoints and container widths.
- Motion duration and easing.
- Semantic states: success, warning, danger, info, disabled.

Use semantic tokens rather than scattering raw values. Reuse existing tokens if the repository already has a system.

## Interface quality
Every important screen should include appropriate:
- Loading and skeleton state.
- Empty state with a useful next action.
- Success/confirmation state.
- Validation and recoverable error state.
- Permission-denied state.
- Offline or dependency-failure state where relevant.
- Destructive-action confirmation and undo/recovery when possible.

## Interaction design
- Make primary actions visually and semantically clear.
- Prevent accidental destructive actions.
- Preserve user work after validation errors.
- Use clear labels and helpful inline guidance.
- Provide immediate feedback for asynchronous actions.
- Avoid deceptive urgency, dark patterns, and misleading controls.
- Ensure tables, filters, search, pagination, and bulk actions behave predictably.

## Accessibility
Target WCAG 2.2 AA as a baseline:
- Semantic landmarks and heading hierarchy.
- Keyboard-operable controls and logical focus order.
- Visible focus indicators.
- Correct labels, names, roles, and state.
- Sufficient text and non-text contrast.
- Reduced-motion support.
- Accessible validation and status announcements.
- No color-only communication.
- Touch targets appropriate for mobile.
- Dialog focus management and escape behavior.

## Responsive quality
Test realistic widths, not only one desktop and one mobile screenshot. Check overflow, long labels, zoom, keyboard, touch, sticky elements, navigation, and content density.

## Visual craft
Use consistent alignment, spacing, hierarchy, typography, and restraint. Avoid arbitrary gradients, excessive shadows, unnecessary animation, generic dashboard clutter, and inconsistent iconography. Use real product content and believable states.

## Frontend implementation
- Reuse primitives without making every component overly generic.
- Keep state local unless it is genuinely shared.
- Avoid unnecessary client-side JavaScript.
- Use optimized image delivery and appropriate loading priorities.
- Prevent layout shift.
- Respect reduced motion and user preferences.
- Use design tokens and component variants.

## Review
Evaluate the full workflow, not isolated screenshots. Test keyboard-only operation, screen-reader semantics where feasible, narrow screens, zoom, slow network, loading, error, and empty states.
