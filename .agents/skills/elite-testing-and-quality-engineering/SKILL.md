---
name: elite-testing-and-quality-engineering
description: Choose risk-based tests and release gates for SaaS changes. Use when adding tests, judging quality, or deciding whether a change is safe to ship.
---

# 09 — Testing and Quality Engineering

## Testing strategy
Use a risk-based testing pyramid:
- Unit tests for deterministic domain logic and utilities.
- Integration tests for database, auth, provider adapters, and server boundaries.
- Component tests for meaningful UI behavior.
- End-to-end tests for critical user journeys.
- Contract tests for external APIs/webhooks where practical.
- Load, resilience, and security tests for high-risk systems.

Do not optimize for a vanity coverage percentage. Test important behavior and failure modes.

## Test design
For each feature cover:
- Happy path.
- Boundary values.
- Invalid and missing inputs.
- Unauthorized and forbidden access.
- Tenant isolation.
- Empty and large datasets.
- Duplicate requests and retries.
- Concurrent operations.
- Provider timeout, failure, and malformed response.
- Network interruption and partial completion.
- Accessibility and responsive behavior for UI.

## Test data
Use isolated, deterministic fixtures. Avoid production personal data. Clean up created data. Make tests independent and safe to run repeatedly. Control time, randomness, and external dependencies where possible.

## End-to-end critical paths
Maintain tests for:
- Sign-up/sign-in/recovery.
- Onboarding.
- Core product workflow.
- Billing/checkout and entitlement changes.
- Credit/usage consumption if applicable.
- Upload/download if applicable.
- Team/tenant permissions if applicable.
- Account deletion/export where applicable.

## CI quality gates
Run appropriate:
- Formatting.
- Lint.
- Type checking.
- Unit/integration tests.
- E2E smoke tests.
- Production build.
- Dependency and secret scanning.
- Migration validation.
- Accessibility checks on key pages.

A failed gate must be investigated. Do not delete or weaken tests to make CI green without an approved reason.

## Test quality
Tests should assert externally observable behavior and invariants, not implementation trivia. Avoid brittle selectors and arbitrary sleeps. Prefer accessible roles and stable test IDs only where needed.

## Release decision
Classify failures:
- Blocker: security, data loss, cross-tenant access, broken critical path, billing corruption.
- Critical: major workflow unavailable or severe regression.
- High: important function degraded with workaround.
- Medium/low: limited impact and documented.

Do not ship blockers. Record accepted risks and owners.
