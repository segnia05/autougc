---
name: elite-codebase-intelligence
description: Map an unfamiliar or established repository before changing it, including entry points, data flow, trust boundaries, and change impact. Use when exploring a codebase, tracing a feature, assessing regression risk, or before editing an existing system.
---

# 01 — Codebase Intelligence and Reverse Engineering

## Objective
Build a reliable mental and written model of an unfamiliar repository before modifying it. Treat the codebase as a connected system, not a collection of files.

## Discovery sequence
1. Read repository-level instructions (`AGENTS.md`, `CLAUDE.md`, `README`, contribution guides, package scripts).
2. Inspect the package manager and lockfile; identify exact framework, runtime, compiler, and major dependency versions.
3. Map top-level directories and application entry points.
4. Inspect framework configuration, TypeScript configuration, lint/format configuration, environment variable examples, and build scripts.
5. Locate routes, layouts, templates, middleware/proxy, components, hooks, utilities, services, repositories, schemas, migrations, tests, and deployment files.
6. Locate auth, authorization, billing, webhooks, email, file storage, queues, analytics, and external API integrations.
7. Trace critical user journeys end-to-end.
8. Inspect test and CI coverage.
9. Record unknowns and risky areas.

## Relationship mapping
For each feature, trace:
`user action → UI component → client state/form → server boundary → validation → authorization → domain/service logic → repository/query → database or external provider → response → UI state`.

Also trace reverse dependencies:
- Which pages/components consume this module?
- Which routes or jobs call this service?
- Which tables, indexes, constraints, and migrations support it?
- Which environment variables and provider credentials are required?
- Which tests assert its behavior?
- Which metrics/logs reveal its health?

Use repository search and language tooling to confirm relationships. Do not infer relationships from filenames alone.

## Required artifacts
Create or update:
- `docs/engineering/CODEBASE_MAP.md`: structure, entry points, important modules, and trust boundaries.
- `docs/engineering/CRITICAL_FLOWS.md`: sequence descriptions for core workflows.
- `docs/engineering/DEPENDENCY_MAP.md`: internal modules and external services.
- `docs/engineering/KNOWN_RISKS.md`: uncertain, fragile, deprecated, or untested areas.

Do not create these files automatically if the repository has an established equivalent. Extend the existing source of truth.

## Investigation methods
- Search for symbols, imports, route paths, schema names, environment variables, and event names.
- Follow imports and call sites, not just definitions.
- Inspect generated types and ORM schema when data contracts are unclear.
- Inspect git history for context when a behavior is surprising or a regression is suspected.
- Run the application and tests when possible; static reading is not enough for runtime behavior.
- Inspect network requests and browser behavior when debugging frontend/server interactions.
- Use dependency graph tools only if available and useful; validate their output.

## Change impact analysis
Before editing, list:
- Directly affected modules.
- Indirect consumers.
- Data and migration impact.
- API and integration contract impact.
- Auth and permission impact.
- SEO and route impact.
- Test coverage and missing tests.
- Deployment/environment impact.
- Rollback strategy.

## Stop conditions
Pause and ask for clarification or approval if:
- The change could destroy or irreversibly transform production data.
- The intended authorization model is unclear.
- Billing, entitlement, or credit semantics are ambiguous.
- A provider contract or compliance requirement is unknown and materially affects implementation.
- The repository is in a broken or dirty state that makes safe edits uncertain.

## Output format
Summarize what was inspected, what is understood, the exact flow being changed, unknowns, and likely regression points. Never claim complete codebase comprehension without a systematic repository-wide review.
