---
name: elite-architecture-and-system-design
description: Design Next.js SaaS architecture, including domains, trust boundaries, multi-tenancy, API contracts, and architecture decision records. Use when planning a new system, a major design change, tenancy, or service boundaries.
---

# 02 — Architecture and System Design

## Design goals
Optimize for correctness, clarity, evolvability, operational simplicity, and measured scalability. Architecture should fit product constraints and team capability.

## Requirements first
Capture:
- Personas, roles, permissions, and tenant model.
- Core workflows and domain invariants.
- Data classification, retention, and deletion requirements.
- Availability, latency, throughput, and recovery objectives.
- Billing, metering, credits, quotas, and entitlement rules.
- External providers and failure dependencies.
- Geographic, legal, and compliance constraints.
- Expected launch scale and plausible growth scenarios.

Distinguish measured requirements from assumptions.

## Architecture method
1. Identify bounded domains and business capabilities.
2. Define ownership of domain rules and data.
3. Draw trust boundaries and identify privileged operations.
4. Define contracts between UI, server, database, jobs, and providers.
5. Select synchronous vs asynchronous execution based on latency and reliability.
6. Define consistency, idempotency, retry, timeout, and ordering behavior.
7. Define cache ownership, invalidation, and freshness.
8. Define observability and operational ownership.
9. Document significant decisions as ADRs.

## Default approach for a Next.js SaaS
Start with a well-structured modular monolith unless real requirements justify service separation:
- Presentation and route composition.
- Application/use-case layer.
- Domain rules and value objects where useful.
- Infrastructure adapters for database, email, payments, storage, AI, and analytics.
- Background worker/queue boundary for long-running tasks.
- Shared schemas/contracts with clear ownership.

Avoid turning every utility into a layer. Introduce abstractions where they isolate change, enforce invariants, or improve testing.

## Multi-tenancy
Explicitly decide tenant isolation:
- How tenant identity is derived from authenticated server-side context.
- Whether every tenant-owned row carries a tenant key.
- How queries enforce tenant scope.
- Whether database row-level security is appropriate.
- How background jobs preserve tenant context.
- How exports, search indexes, caches, object storage, and logs prevent cross-tenant leakage.
- How support/admin access is authorized and audited.

Never trust a tenant ID supplied only by the browser.

## API and event contracts
For each contract define:
- Input and output schema.
- Authentication and authorization.
- Validation and normalization.
- Error codes and retryability.
- Rate and payload limits.
- Idempotency key behavior.
- Versioning and compatibility.
- Observability fields that do not leak secrets or sensitive content.

## Resilience
Consider dependency timeouts, bounded retries with jitter, circuit breaking where justified, dead-letter handling, provider outages, duplicate webhooks, partial failures, and reconciliation jobs.

## Architecture review questions
- Is there one clear source of truth?
- Can a failed request be retried safely?
- Can the system distinguish user error from provider/system error?
- Can a tenant access another tenant's data through any path?
- What happens when a dependency is slow or unavailable?
- Can schema changes be deployed without downtime?
- Can operators diagnose and recover failures?
- Is complexity justified by a real requirement?

Use `templates/adr-template.md` for important decisions.
