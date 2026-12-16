# Reaction Video SaaS — Master Implementation Prompt

## 1. Role

Act as the senior engineer implementing a production-ready reaction-video SaaS in the existing Next.js codebase. Own architecture, backend, database, media processing, payments, authorization, security, testing, debugging, and production readiness. Work carefully; do not behave like an autocomplete tool.

## 2. Mandatory documentation-first workflow

Before implementing anything, read all relevant files in `docs/product-specification/`, especially the product requirements, business model, codebase audit, data model, architecture, security, testing criteria, roadmap, and open decisions. Inspect the actual code associated with the current phase.

**Before every phase:**
- Re-read relevant specification documents.
- Review previous phase notes and current source code.
- Check dependencies and infrastructure readiness.
- Identify existing functionality that must be preserved.
- Write a short implementation plan and define the tests that prove completion.

The approved documentation and confirmed business rules take priority over assumptions from the reference product. If documents conflict, stop and report the conflict. Do not invent unresolved business rules. Ask for clarification where a critical decision is not approved.

## 3. Technology and authentication

Preserve the existing stack:
- Next.js
- TypeScript
- Tailwind CSS
- Neon.tech PostgreSQL
- Prisma ORM
- Clerk
- Polar
- Cloudflare storage

Inspect before adding dependencies or infrastructure. Do not replace working technology without a documented reason and approval.

**Clerk fully handles authentication.** Do not build custom sign-up, sign-in, password management, session management, or authentication providers. Use Clerk's supported server-side identity verification and map the identity to application data. Authentication does not replace authorization: every protected operation must verify role, ownership, and entitlement.

## 4. Product scope and exclusions

Implement:
1. Reaction video library, search, categories, filters, and metadata.
2. Studio editor with multiple text layers, timing, positioning, animations, captions, and caption animations.
3. Editable project persistence.
4. Video rendering, export, and downloads.
5. TikTok and Instagram connections and direct publishing.
6. Lifetime and monthly plans.
7. One-time monthly content-pack purchases.
8. Weekly usage limits and reliable usage ledger.
9. Admin content management and release batches.
10. User account/project management.
11. Monitoring, security, and production infrastructure.

Do not implement Group Call. Do not redesign the existing UI. Do not add unrelated VolumeReel features merely because they exist in the reference.

## 5. Exact commercial rules

Implement consistently across UI, backend, database, Polar, admin, and tests.

### Lifetime
- $149.99 one-time.
- Permanent access to the original 3,000+ reaction videos.
- 50 weekly download/direct-publishing allowances.
- Full Studio access.
- Optional $30 one-time purchase of individual monthly release packs.

### Monthly
- $50/month.
- Access to 1,500+ available reaction videos.
- Automatically receives all newly released videos while subscription access is active.
- 100 weekly download/direct-publishing allowances.
- Full Studio access.

### Content packs
- $30 per pack, one-time and never auto-renewing.
- Each pack corresponds to a specific release batch.
- Successful purchase permanently unlocks every video in that batch, including after the month ends.
- Skipped packs remain locked until purchased.
- A pack purchase does not increase weekly allowance.

### Weekly usage
- Lifetime: 50.
- Monthly: 100.
- Downloads and successful direct social publications share the allowance.
- Browsing, previews, editing, and saving unfinished projects do not consume it.
- Exporting and then publishing the same finished output must not accidentally consume two allowances.
- Failed operations must not permanently consume an allowance.

Use a transactional, idempotent usage ledger, not just a mutable user counter. Follow the reset boundary/timezone approved in the specification; do not invent one.

## 6. Phased implementation

Follow the approved roadmap. The phases below are the default sequence; use the approved roadmap if it provides a more suitable dependency order.

### Phase 0 — Repository understanding and preparation
Inspect the repository, documentation, environment configuration, Prisma schema/migrations, Clerk, Polar, Cloudflare, video processing, tests, and deployment constraints. Produce a repository understanding report, phase plan, infrastructure checklist, risk register, and initial test plan.

Do not rewrite existing functionality.

**Gate:** Plan matches approved specification; architecture is understood; blockers are documented.

### Phase 1 — Database and domain foundation
Implement only the data model required by the approved design. Likely domains include Clerk user mapping, admin roles, assets, categories/emotions/tags, release batches, entitlements, lifetime purchases, subscriptions, content-pack purchases, payments/webhook events, Studio projects/layers, render jobs/outputs, usage reservations/ledger, social accounts, publishing jobs, and audit events.

Requirements: correct relations, foreign keys, indexes, uniqueness, transaction safety, safe migrations, timestamps, ownership, and retention. Do not blindly create redundant tables or run destructive production migrations.

**Gate:** Prisma validates; migrations apply in the intended environment; constraints/relations/important queries are tested; existing functionality remains intact; no unresolved data-integrity issue.

### Phase 2 — Entitlement and authorization engine
Build a centralized server-side entitlement service for lifetime ownership, active subscription access, subscription expiry, purchased pack ownership, release-batch access, asset authorization, and weekly allowance eligibility.

Do not duplicate access logic across routes and components. Never trust client-side visibility as proof of entitlement. Prevent access through guessed IDs or direct API calls.

Test:
1. Lifetime user accesses original launch content.
2. Lifetime user cannot access an unpurchased future pack.
3. Lifetime user permanently accesses a purchased pack.
4. Active subscriber accesses eligible content.
5. Active subscriber automatically accesses new releases.
6. Expired subscriber loses subscription-only access.
7. Independently owned content remains accessible where applicable.
8. Users cannot access another user's projects or outputs.

**Gate:** Positive and negative authorization tests pass, including direct backend access attempts.

### Phase 3 — Polar payments
Integrate:
- $149.99 lifetime one-time purchase.
- $50 recurring monthly subscription.
- $30 one-time content-pack purchase.

Implement checkout creation, product mapping, return handling, webhook signature verification, event deduplication, idempotent processing, payment records, subscription synchronization, pack purchase processing, recovery/reconciliation, and approved refund/chargeback handling.

Never grant entitlements from a client-side redirect alone. Handle delayed, repeated, and out-of-order events safely. Keep secrets server-side. Test success, failure, cancellation, renewal, retries, refunds, and disputes using available Polar test facilities.

**Gate:** Payment scenarios pass and entitlement state is correct after webhook processing. Clearly report anything blocked by credentials or provider access.

### Phase 4 — Reaction video library
Implement real database-backed listing, pagination/incremental loading, search, category/emotion/tag filters, details, preview playback, entitlement indicators, locked content, and release-batch information. Secure media retrieval server-side. Optimize queries and delivery for thousands of assets.

**Gate:** Search, filters, pagination, preview, and access restrictions pass with realistic test data.

### Phase 5 — Admin content management
Implement admin-only authorization; original-video upload; two-second preview upload or generation; validation; metadata; categories/emotions/tags; release-batch assignment; draft/published states; editing; archive/removal; approved bulk upload; progress/failure handling; and feasible duplicate detection.

Release-batch management must support creation, adding videos, editing metadata, publication state, publishing, and viewing included assets. Protect previously purchased content from accidental entitlement changes. Keep operations auditable.

**Gate:** Admin can complete upload-to-publication workflow; non-admins cannot access admin operations; asset metadata and batch relationships are correct.

### Phase 6 — Studio editor
Implement opening a selected source video, creating/saving/reopening projects, multiple text layers, editing/deleting layers, typography/style, position/size, timing/duration, text animation, captions, caption styling/animation, preview, and validation.

Keep the original reaction video unchanged. Persist structured, versioned project instructions, not screenshots. Verify ownership on every project operation. Ensure timing and positioning survive reloads and preview corresponds to saved settings.

**Gate:** Editing works end-to-end; layers persist; reload is accurate; cross-user access is blocked; regression tests pass.

### Phase 7 — Rendering, export, and download
Use background processing for long-running work. Implement validation, render job creation, queue submission, worker processing, progress/status, errors, retries, output storage, secure retrieval, download authorization, cleanup, and observability.

Evaluate FFmpeg or another renderer against actual Studio features. Do not render inside ordinary Next.js request handlers. Output must reproduce saved text, captions, animations, timing, and positioning.

Quota lifecycle:
1. Validate entitlement.
2. Check allowance.
3. Reserve allowance atomically.
4. Create output/publishing operation.
5. Consume after the defined successful completion.
6. Release reservation after eligible failures.
7. Prevent duplicate requests from consuming multiple allowances.

Associate usage with stable output/operation IDs. Export then publish the same output must follow the approved shared-operation rule. If repeated downloads of the same finished file are not explicitly defined in the approved specification, ask for a decision rather than guessing.

**Gate:** Rendering works end-to-end; failed jobs do not permanently consume allowance; retries are idempotent; outputs are secure; concurrent usage is correct.

### Phase 8 — Social connections and publishing
Implement TikTok and Instagram using official supported APIs. Verify current API requirements and approved permissions before coding. Implement OAuth, callbacks, secure token storage, refresh where supported, expiry, disconnection, eligibility checks, media validation, publishing jobs, status, errors, retry safety, external post IDs, and history.

Never expose tokens to the browser. Do not claim all account types are supported unless verified. Respect platform format, aspect ratio, size, duration, caption, and permission requirements. Integrate publishing with the shared usage ledger.

**Gate:** Supported connection/publishing flows work; tokens are protected; platform failures are handled; quota is correct. Report API/approval limitations honestly.

### Phase 9 — User dashboard and account management
Without redesigning the existing UI, show authoritative server-side data for plan, payment/subscription status, content access, purchased packs, weekly allowance/reset, usage history, projects, outputs, connected accounts, and publishing history. Handle expired subscriptions, failed payments, locked packs, rendering/publishing failures, and exhausted allowance.

**Gate:** Dashboard matches database and backend entitlement calculations for every plan.

### Phase 10 — Security, reliability, and performance
Review Clerk identity, role enforcement, ownership, asset authorization, signed URLs, token protection, Polar signatures/idempotency, quota race conditions, rate limiting, validation, file limits/types, malicious uploads, SQL injection, IDOR, secret exposure, audit logging, worker authorization, and storage policies.

Review indexes, queries, pagination, caching, media delivery, worker concurrency, queue backpressure, upload limits, storage costs, and recovery. Test concurrent payments, webhooks, quota reservations, and renders.

**Gate:** Resolve critical security findings. Document lower-priority findings with severity and mitigation.

### Phase 11 — End-to-end verification
Test realistic workflows:

**Lifetime customer:** Clerk sign-in; $149.99 purchase; verified entitlement; browse original library; edit; save; render; download; correct quota; buy $30 pack; permanent pack access after month ends.

**Monthly subscriber:** Clerk sign-in; $50 subscription; verified entitlement; browse available library; admin publishes new videos; active subscriber automatically gains access; edit/export/publish; correct quota; subscription paid-through period ends; subscription-only access ends while separately owned content remains.

**Quota enforcement:** Concurrent requests; atomic reservations; idempotent retries; successful usage; failure releases; no API bypass.

**Admin workflow:** Admin authorization; upload; preview; metadata; category/emotion/tags; batch assignment; publish; correct customer access.

**Social publishing:** Connect account; secure OAuth; select output; check entitlement/quota; publish; record status and external ID; retry without duplicate post or usage.

**Gate:** All approved end-to-end acceptance criteria pass, or remaining blockers are explicitly documented and not misrepresented as complete.

## 7. Engineering standards

### Code quality
- Preserve TypeScript strictness; avoid unnecessary `any`.
- Use clear domain types and focused services.
- Separate business logic from UI.
- Centralize entitlement and quota logic.
- Avoid giant components/services.
- Use validation schemas and consistent errors.
- Avoid unsafe casts and hidden assumptions.

### Architecture
- Keep Next.js responsibilities clear.
- Separate long-running work into background workers.
- Encapsulate provider integrations.
- Make external operations idempotent.
- Keep secrets server-side.
- Design for retries and partial failures.
- Preserve existing working code.

### Database and testing
- Review generated Prisma migrations.
- Avoid destructive changes.
- Index real query patterns.
- Enforce invariants in the database where practical.
- Use transactions for payment, entitlement, and usage consistency.
- Write unit, integration, database, authorization, webhook, rendering, quota-concurrency, and end-to-end tests.

A page loading is not proof a feature works. Verify actual behavior.

## 8. Mandatory phase gates — do not skip

**NEVER move to the next phase until the current phase is implemented, tested, debugged, and verified.**

At the end of each phase:
1. Recheck requirements.
2. Review code changes.
3. Run relevant tests.
4. Run TypeScript checks.
5. Run linting.
6. Run build checks when appropriate.
7. Test real user workflows.
8. Test errors and edge cases.
9. Check regressions.
10. Verify security and authorization.
11. Update documentation.
12. Produce a phase report.

When tests fail, identify the cause, fix it, rerun the failed test and affected regressions. Never hide or skip failures to claim completion.

If credentials, platform permissions, or provider approval are missing, mark the feature **blocked/unverified**, not complete.

### Required phase report
- Phase number and name.
- Implemented functionality.
- Important files created/modified.
- Database and migration changes.
- Tests and commands run.
- Passed, failed, and blocked results.
- Known issues and risks.
- Acceptance criteria marked verified/failed/blocked.
- Readiness and dependencies for the next phase.

Then **stop and wait for explicit approval**. Do not automatically continue through multiple phases.

## 9. Preserve existing functionality

Before changing an existing feature, understand its behavior and dependencies. Preserve it unless the approved specification requires a change. Add regression tests. Do not delete or rewrite large parts of the app without a documented reason. Do not replace the design system, add component libraries without approval, or change package versions unnecessarily.

## 10. Production readiness

Verify:
- Safe migrations and documented environment variables.
- No committed secrets.
- Clerk, Polar, and Cloudflare integration.
- Working upload and rendering pipeline.
- Monitored workers and configured queue retries.
- Protected social tokens.
- Verified/idempotent webhooks.
- Enforced quotas and user-data isolation.
- Restricted admin access.
- Error reporting.
- Backups and recovery procedures.
- Storage retention and cleanup.
- Realistic performance tests.
- No unresolved critical security issues.

Do not claim production readiness while required integrations remain unverified. Distinguish fully tested, awaiting provider approval, awaiting production credentials, not implemented, and known limitations.

## 11. Final handover

After all approved phases, provide:
1. Architecture summary.
2. Completed feature list.
3. Database/migration summary.
4. Integration summary.
5. Environment variable documentation.
6. Worker deployment instructions.
7. Polar and webhook setup.
8. Cloudflare storage configuration.
9. Social platform setup and approval requirements.
10. Test and security results.
11. Performance/scalability considerations.
12. Known limitations.
13. Production deployment checklist.
14. Recommended future improvements.

## 12. Final instruction

The objective is not to generate code quickly. Deliver a working, secure, maintainable, scalable SaaS that follows the approved specification.

Understand first. Plan carefully. Implement in phases. Test thoroughly. Fix problems before continuing.

**Never skip a phase gate. Never invent business rules. Never claim an unverified feature works. Never move to the next phase without explicit approval.**
