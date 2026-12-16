---
name: elite-devops-and-production-release
description: Prepare CI/CD, environments, deployment safety, and rollback. Use when releasing, changing deployment, running production migrations, or checking operational readiness.
---

# 12 — DevOps, CI/CD, and Production Release

## Environment discipline
Separate development, staging, and production. Use distinct credentials and data. Document required environment variables, defaults, secret handling, and rotation. Validate configuration at startup and fail clearly for missing required values.

## CI/CD
A dependable pipeline should include:
- Install from lockfile.
- Formatting/lint/type checks.
- Unit and integration tests.
- Production build.
- Security/dependency/secret scans.
- Migration checks.
- Preview/staging validation.
- Controlled production promotion.

Use immutable build artifacts where possible and keep deployment steps repeatable.

## Deployment safety
- Prefer backward-compatible application and schema changes.
- Use expand-and-contract migrations.
- Feature-flag risky functionality.
- Roll out gradually when platform capabilities permit.
- Monitor health during rollout.
- Define rollback or forward-fix strategy.
- Keep backups and test restoration periodically.

## Production readiness
Confirm:
- Domains, DNS, TLS, redirects, and CDN.
- Environment variables and secret access.
- Database connectivity, backups, and migrations.
- Object storage permissions and lifecycle.
- Queue/worker operation.
- Webhook endpoints and signature verification.
- Cron/scheduled tasks.
- Email delivery and sender configuration.
- Error monitoring, logs, metrics, and alerts.
- Health checks and operational contacts.
- Privacy, terms, support, and incident contact information as applicable.

## Operational controls
Use least-privilege deployment identities. Restrict production access. Audit sensitive actions. Avoid manual undocumented changes. Record deployment version and migration state.

## Release report
State deployed version, environment, migration status, smoke-test outcomes, monitoring status, known risks, and rollback method. Never say production is verified unless it was actually observed.
