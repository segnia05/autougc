---
name: elite-debugging-and-incident-response
description: Debug from evidence and handle production incidents without guessing. Use when investigating bugs, regressions, failed jobs, or production outages.
---

# 10 — Debugging and Incident Response

## Debugging discipline
Do not guess and randomly edit. Establish facts, reproduce, isolate, identify root cause, implement the smallest safe fix, and verify regression behavior.

## Workflow
1. Capture exact symptom, expected behavior, actual behavior, environment, time, user impact, and recent changes.
2. Reproduce locally or in a safe environment.
3. Gather relevant logs, traces, metrics, browser/network evidence, and database state.
4. Form ranked hypotheses with evidence that would confirm or falsify each.
5. Narrow the failure boundary using controlled experiments.
6. Identify root cause, not merely the visible symptom.
7. Implement a minimal fix with a regression test.
8. Run targeted and broader checks.
9. Review adjacent failure modes.
10. Document cause, fix, impact, and prevention.

## Production incidents
Prioritize:
1. Protect users and data.
2. Stop ongoing harm.
3. Restore service safely.
4. Preserve evidence.
5. Communicate impact and status accurately.
6. Perform root-cause analysis after stabilization.

Use rollback, feature disablement, traffic reduction, or provider failover only when authorized and understood. Avoid speculative production commands.

## Observability
Prefer structured logs with timestamp, severity, service, environment, request/correlation ID, operation, and safe identifiers. Use traces for cross-service flows and metrics for rates, latency, saturation, and errors.

Never log passwords, tokens, secret keys, full payment data, or unnecessary user content.

## Common debugging areas
- Server/client boundary and hydration.
- Stale or incorrectly scoped caches.
- Auth/session and tenant context.
- Race conditions and duplicate events.
- Database constraints and transaction boundaries.
- Provider timeout/rate limits.
- Environment/configuration drift.
- Build/runtime version mismatch.
- Queue retries and poison messages.
- CDN, DNS, TLS, and deployment routing.

## Post-incident review
Record timeline, impact, detection, root cause, contributing factors, resolution, what worked, what failed, and tracked prevention actions. Blamelessly improve systems rather than assigning personal fault.
