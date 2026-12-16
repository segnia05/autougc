# Production Release Checklist

## Scope and readiness
- [ ] Acceptance criteria verified
- [ ] No unresolved blocker/critical defect
- [ ] Diff reviewed; unrelated changes removed

## Quality
- [ ] Format/lint passed
- [ ] Typecheck passed
- [ ] Unit/integration tests passed
- [ ] Critical E2E flows passed
- [ ] Production build passed
- [ ] Accessibility and responsive checks completed

## Security and data
- [ ] Server-side authorization verified
- [ ] Tenant isolation verified
- [ ] Inputs validated and outputs safely handled
- [ ] Secrets and sensitive logs reviewed
- [ ] Rate/size/concurrency limits considered
- [ ] Webhooks idempotent and verified
- [ ] Migrations reviewed and recovery plan exists
- [ ] Backup/restore considerations addressed

## SEO and performance
- [ ] Metadata and canonical correct
- [ ] Robots and sitemap correct
- [ ] Structured data valid and truthful
- [ ] No accidental indexing of private/duplicate pages
- [ ] Performance regression reviewed

## Operations
- [ ] Environment variables configured
- [ ] Monitoring/logging/alerts ready
- [ ] Background workers and scheduled jobs verified
- [ ] Rollout and rollback understood
- [ ] Documentation/runbooks updated
- [ ] Smoke test completed

## Sign-off
- Release version:
- Environment:
- Verified by:
- Remaining risks:
