---
name: elite-security-and-privacy
description: Threat-model and implement authentication, authorization, uploads, secrets, webhooks, and privacy controls. Use when changing auth, permissions, uploads, secrets, webhooks, or handling user data.
---

# 06 — Application Security and Privacy

## Security posture
Use defense in depth and threat-model meaningful features. Follow current OWASP guidance, framework security guidance, and provider recommendations. Security is continuous; no checklist guarantees a system is secure.

## Threat modeling
For each important feature identify:
- Assets and sensitive data.
- Actors, roles, and trust boundaries.
- Entry points and exposed interfaces.
- Abuse cases and attacker goals.
- Likely vulnerabilities and impact.
- Mitigations, residual risks, and tests.

Consider cross-tenant access, account takeover, privilege escalation, injection, SSRF, XSS, CSRF, insecure direct object references, replay, abuse, denial of service, data leakage, and supply-chain risk.

## Authentication and authorization
- Use a maintained authentication solution and secure configuration.
- Enforce authorization server-side for every protected resource and mutation.
- Apply least privilege and deny by default.
- Verify ownership and tenant scope on every object access.
- Protect session cookies with appropriate Secure, HttpOnly, and SameSite settings.
- Use safe session rotation, expiration, revocation, and account recovery.
- Add MFA or stronger controls for high-risk/admin operations where appropriate.
- Avoid leaking whether an account exists in sensitive flows.
- Audit privileged actions.

## Input and output
- Validate all untrusted input at runtime.
- Use parameterized database queries.
- Escape output for its context.
- Sanitize permitted rich HTML with a maintained sanitizer.
- Restrict file type, size, count, and content; do not trust filename or browser MIME type.
- Protect against path traversal and unsafe archive extraction.
- Defend server-side fetches against SSRF with destination allowlists and network restrictions.
- Avoid unsafe redirects and open redirect behavior.

## Secrets and configuration
- Keep secrets out of source control, client bundles, logs, and error responses.
- Use a secret manager or deployment environment secrets.
- Rotate compromised credentials.
- Separate development, staging, and production credentials.
- Scope provider keys to minimum required privileges.
- Never print secret values during debugging.

## Abuse controls
Use rate limits, quotas, payload limits, concurrency limits, bot controls, and cost controls for expensive endpoints. Rate-limit by meaningful dimensions such as account, tenant, IP, and operation while accounting for shared NATs and legitimate usage.

## Uploads and user content
- Enforce upload limits before expensive processing.
- Store uploads outside executable/public web roots where possible.
- Use private object storage and short-lived signed URLs.
- Scan or sandbox risky files when appropriate.
- Validate media through content inspection.
- Prevent unauthorized access to stored objects.
- Define retention and deletion for originals, derivatives, and backups.

## Webhooks and integrations
- Verify signatures against raw request bodies as required by the provider.
- Enforce timestamp/replay protection when supported.
- Persist event IDs and process idempotently.
- Validate event type and expected account/tenant.
- Do not trust client-provided provider status.
- Limit outbound network destinations and protect credentials.

## Privacy
Document data collected, purpose, legal basis where applicable, retention, subprocessors, user rights, export/deletion behavior, and international transfers. Minimize collection. Do not send sensitive user content to analytics or AI providers without a clear, disclosed purpose and appropriate controls.

## Logging and incident readiness
Log security-relevant events without secrets or unnecessary personal data. Include correlation IDs. Restrict log access and retention. Define incident escalation, credential rotation, containment, notification assessment, and post-incident review.

## Security release gate
Review dependencies, authz, tenant isolation, input validation, output encoding, CSRF/XSS/SSRF, uploads, secrets, rate limits, webhook verification, data retention, security headers, and error leakage. Run automated scanners where available, but do not treat scanner output as a complete audit.
