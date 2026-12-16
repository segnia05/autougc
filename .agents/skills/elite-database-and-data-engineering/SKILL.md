---
name: elite-database-and-data-engineering
description: Design schemas, migrations, transactions, billing ledgers, and safe queries. Use when changing database schema, migrations, queries, credits, balances, or data integrity.
---

# 04 — Database and Data Engineering

## Schema design
- Model domain entities and relationships explicitly.
- Choose primary keys, foreign keys, unique constraints, nullability, and delete behavior intentionally.
- Add indexes based on actual query patterns and cardinality.
- Include tenant scope in constraints and indexes where required.
- Store timestamps consistently, normally in UTC, and render in user locale.
- Define money, credits, quantities, and rounding with precise units and integer minor units where appropriate.
- Avoid storing derivable data unless there is a documented performance or audit reason.

## Integrity
Enforce critical invariants in the database where possible:
- Uniqueness.
- Referential integrity.
- Non-negative balances and valid states.
- Idempotency records.
- Tenant ownership constraints.
- Required relationships.

Application validation improves UX but does not replace database constraints.

## Migrations
- Review generated SQL before applying.
- Prefer expand-and-contract migrations for zero/low-downtime deployments.
- Backfill in bounded batches.
- Avoid long table locks on large datasets.
- Make migrations safe to retry where possible.
- Separate schema migration from risky data transformation.
- Define backup and recovery requirements for destructive changes.
- Never run destructive production migrations without explicit approval.

## Transactions and concurrency
Use transactions for related writes that must succeed or fail together. For counters, balances, credits, inventory, and quotas, use atomic updates, constraints, locking, or serializable strategies as appropriate. Do not implement read-then-write logic that can race.

## SaaS billing and credits
- Treat the payment provider as an external event source, not the sole source of application entitlement truth.
- Verify webhook signatures.
- Make webhook processing idempotent.
- Persist provider event IDs and processing outcomes.
- Model subscription state transitions explicitly.
- Keep an auditable ledger for credit grants, consumption, refunds, and adjustments.
- Use atomic debit operations; never allow concurrent requests to overspend a balance.
- Define refund, chargeback, cancellation, grace period, and failed payment behavior.
- Reconcile local state with provider state.

## Query quality
- Inspect query plans for expensive queries.
- Avoid N+1 access.
- Paginate with stable ordering; use cursor pagination for large/changing datasets.
- Bound all user-controlled filters and sort fields.
- Add query timeouts where supported.
- Avoid loading entire tables into application memory.

## Data lifecycle
Define retention, export, deletion, backup, restore, and legal hold behavior. Consider derived data, search indexes, object storage, caches, logs, and third-party processors—not only primary database rows.

## Verification
Test constraints, transaction rollback, concurrent writes, duplicate events, tenant isolation, migrations on realistic data volumes, and recovery procedures.
