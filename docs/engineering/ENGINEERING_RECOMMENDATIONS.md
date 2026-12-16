# Engineering recommendations

Remediation of the P0 identity and fake-write issues is recorded in `REMEDIATION_LOG.md`. The priorities below still stand for everything that log lists as open. Do not treat this repository as production-ready.

Priority meanings: P0 exploitable or data-corrupting, P1 required before customers, P2 quality, P3 later.

The identity and fake-write work is in source. See `REMEDIATION_LOG.md`. Item 6 below, the in-source secret fallbacks, is still open. Do not add replicas or more programmatic pages until the open P1 items are done.

## P0 — identity and tenant writes

1. Done in source: `getAuthContext` and middleware no longer accept `x-user-id` as a credential. Inbound identity headers are stripped.
2. Done in source: product APIs require Clerk except webhooks, health, plans, contact, scrape, metrics (bearer), and cron dispatch. Scrape does not write an organization from the body.
3. Done in source: Stripe, Clerk, Polar, and Paddle webhooks reject a missing secret or signature.
4. Done in source: approve, analytics, videos, schedule, accounts, and workspace no longer use the newest organization in the database.
5. Done in source: dispatch requires `CRON_SECRET` and skips posts that still need approval.
6. Still open: delete in-source secret fallbacks and refuse to boot when they would have been used.
7. Done in source: onboarding no longer uses `usr_onboarded_founder`.

Verification: automated tests listed in `TESTING_AND_QUALITY_REPORT.md`. No production deploy in the same change.

## P1 — one ledger, one payment path, durable media

1. Choose Polar or Paddle or Stripe. Delete the other writers or put them behind a compile-time flag that is off. Unsigned and mock-prefix paths cannot run when `NODE_ENV=production`.
2. Single credit policy: conditional decrement, unique grant reference, same renewal function for every provider. Align free, starter, growth, and scale numbers in one module and import it everywhere, including UI copy.
3. Remove demo inserts from GET handlers and the fixed metrics on `mark_published`.
4. Fix decrypt-before-mock so a bad token cannot leave a post in `processing`. Add a per-post try/catch that records `errorLog` and releases or fails the claim.
5. Persist render jobs in Postgres (`videos.render_status`, `render_job_id`) before returning 202. Refund the credit if the job does not complete. Point `renderEngine` at `uploadMediaBuffer` or stop writing `public/`.
6. Enforce roles: viewers read, editors create, owners bill and erase. Stop auto-inserting memberships in `getAuthContext`.
7. Erasure: owner only, email match, no token fields in export, do not claim a wipe that leaves projects in place.
8. Add `prisma/migrations` from the current schema and apply them to a scratch database. Remove `db push` from any future deploy note.
9. Health readiness returns 503 when `SELECT 1` fails.
10. Make eslint exit 0. The 46 errors are a CI break.
11. Add `output: "standalone"` or change the Dockerfile to `next start`. Do not keep both in disagreement.
12. Replace echo deploy steps with a real apply, or delete the workflow so nobody trusts it.

## P2 — product correctness and SEO foundations

1. Wire the credit badge to `GET /api/v1/billing/subscription`.
2. Implement `DELETE` for a scheduled post or remove the button.
3. Gate the publisher on `dailyPostLimit` and approval.
4. Replace silent TTS with a real provider or label the preview as text-only.
5. Server-render `/`, `/pricing`, `/templates`, and `/brands`. Add `robots.ts` that disallows `/api`, `/dashboard`, `/studio`, `/onboarding`, `/settings`, and auth pages. Remove `/studio` from the sitemap. Set `noindex` on app shells. Use one canonical host.
6. Add empty states now that fake rows are gone.
7. Mobile navigation for the 16rem sidebar.
8. Rate limits in a shared store, with the platform overwriting `x-forwarded-for`.
9. CSRF on every cookie-authenticated mutation. No writes on GET.
10. Start the app in CI with Postgres only after tests stop seeding as a side effect of imports. Prefer a real test runner with explicit cases over a chain of scripts.
11. Delete unused `@neon/config` and `@neon/env` or actually use them. Delete `password_hash` in a migration once Clerk is the only login.
12. Escape approval HTML. Add a CSP that fits Clerk and the font host.

## P3 — scale only after a measurement

1. Move render to a worker process or Lambda after jobs are durable.
2. Replace custom Sentry, PostHog, and Prometheus wrappers with the supported SDKs if those products are actually purchased. Until then, structured logs are enough.
3. Partition sitemaps and add niche pages only when each URL has unique source data. Do not multiply the current six-page template.
4. Index `approval_status` if the approval queue is queried without the existing post indexes covering it. Check `EXPLAIN` first.
5. Evict finished jobs and expired idempotency rows.

## Suggested sequence

| Step | Outcome | Rollback |
| --- | --- | --- |
| 1. Auth and webhook fail-closed | Anonymous callers cannot write | Revert the patch. No schema change. |
| 2. Remove GET seeders and fix tenant filters | Dashboard can be empty. That is correct. | Revert the patch. Existing fake rows remain until cleaned. |
| 3. Credit and billing unification | One number, one provider | Feature flag the provider. Do not delete historical ledger rows. |
| 4. Migrations on a copy of the database | Reviewed SQL | Restore the copy. Do not run against production in this step. |
| 5. Durable render and object storage | 202 means a row exists | Leave the local spawn as a dev-only branch. |
| 6. SEO and empty states | Indexable marketing pages, honest app | Content revert is a normal deploy. |
| 7. CI that matches reality | Lint, types, Postgres-backed tests | Keep the old script until the new runner is green. |

## What this investigation did not prove

- A production build succeeds.
- Docker builds.
- Clerk, Gemini, Polar, Paddle, Stripe, TikTok, or Meta succeed with real keys.
- The six template pages are indexed anywhere.
- Performance under any specific user count.
- That older `docs/ARCHITECTURE.md` matches the code. Use `docs/engineering/` for the current system.

## Assessment by dimension

| Dimension | Status | Severity of the main gap | Priority |
| --- | --- | --- | --- |
| Codebase understanding | Map is based on source. Large UI files and some providers were sampled, not memorized line by line. | — | — |
| Architecture | One Next.js process, Prisma, Clerk. Several “enterprise” modules are in-memory stand-ins. | P1 | P1 |
| Next.js | App Router, no Server Actions, mostly client pages, middleware public list is too wide. | P0 | P0 |
| Frontend quality | Coherent visual tokens. Fake data, broken delete, static credit badge. | P1 | P1 |
| Backend quality | Real Prisma writes mixed with swallowed errors and seed-on-read. | P0 | P0 |
| Database | Schema is coherent. No migrations. Credit and tenant integrity are not enforced in queries. | P0 | P0 |
| Security | Header identity, unsigned webhooks, cross-tenant writes, global dispatch. | P0 | P0 |
| Technical SEO | Slug pages and JSON-LD exist. Canonicals, robots, and sitemap are wrong. | P2 | P2 |
| Programmatic SEO | Six static niches and three tools. No data pipeline. Do not scale it yet. | P2 | P3 until P0 is done |
| UI/UX | Usable structure on desktop from the code. Empty states are hidden by seeders. Mobile unverified. | P1 | P2 after honesty of data |
| Performance | Unmeasured. Render and scrape are the expensive paths. | P1 | P2 |
| Scalability | In-memory queue, cache, and rate limit. Three replicas would not share jobs. | P1 | P1 for durability, P3 for more replicas |
| Testing | `tsc` passes. ESLint fails with 46 errors. Security script does not test the P0 issues. | P1 | P1 |
| Documentation | This directory is the new engineering record. Older docs were not reconciled line by line. | P2 | P2 |
| Production readiness | Not ready. Deploy workflow does not deploy. Backups are not implemented in code. | P0 | P0 |
