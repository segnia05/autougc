---
name: elite-documentation-and-technical-writing
description: Write and update accurate engineering docs, runbooks, and architecture decision records with the code. Use when documenting setup, architecture, APIs, schemas, or operations.
---

# 13 — Documentation and Technical Writing

## Documentation principles
Documentation must be accurate, discoverable, maintained with code, and written for a defined reader. Prefer concise actionable instructions over aspirational prose.

## Required documentation as applicable
- Product overview and terminology.
- Local setup and prerequisites.
- Environment variable reference without secret values.
- Architecture and codebase map.
- Critical workflow and data-flow diagrams.
- API and webhook contracts.
- Database schema and migration process.
- Authentication, authorization, and tenant model.
- Background jobs and scheduled tasks.
- Deployment and rollback runbooks.
- Monitoring, alerts, and incident response.
- Security and privacy controls.
- SEO/PSEO architecture and publishing rules.
- Testing strategy and commands.
- ADRs for important decisions.
- User-facing help and support content.

## Writing standards
- Explain prerequisites, steps, expected output, and failure recovery.
- Include exact commands only after verifying them against the project.
- Identify environment and permission requirements.
- Mark assumptions and version-specific instructions.
- Avoid undocumented acronyms.
- Do not include secrets, personal data, or sensitive infrastructure details.
- Keep screenshots and diagrams current.

## Maintenance
Update docs in the same change when behavior, configuration, APIs, schemas, operations, or user workflows change. Remove obsolete instructions. Assign ownership for operationally critical documentation.
