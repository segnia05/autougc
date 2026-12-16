# Testing and quality report

## How tests are organized

There is no Jest, Vitest, or Playwright dependency. `package.json` script `test` is a chain of `npx tsx tests/<file>.ts` commands. Each file is a script that prints and calls `process.exit(1)` on failure. A failure stops the chain. Later files do not run.

`npm test` includes:

`scraper`, `brandAnalyzer`, `hookEngine`, `scriptGen`, `audioSynthesis`, `studioSync`, `socialOAuth`, `socialScheduler`, `distributionEngine`, `authContext`, `billingCredits`, `planAccessGating`, `dashboardTenancyIsolation`, `seoValidation`, `creatorDeterminism`, `approvalWorkflow`, `permutationDiversity`, `brandMentionEnforcement`, `templateArchetypes`, `postEditorWorkflow`, `securityAudit`, `scalabilityAudit`, `resilienceAudit`, `e2eCriticalFlows`, `accessibilityAudit`, `observabilityAudit`, `complianceAudit`, `devopsAudit`, `functionalityAudit`, `paymentSystem`.

Present on disk and not in that script:

`creativeStudio.test.ts`, `contactDesk.test.ts`, `freeTierCredits.test.ts`, `performanceAnalytics.test.ts`, `creatorAdVault.test.ts`, `dropConcierge.test.ts`, `prePublishApprovalE2E.test.ts`, `calendarDayInspector.test.ts`, `neonE2E.test.ts`, `neonDirectCheck.test.ts`.

`e2eCriticalFlows.test.ts` and several audit scripts default `TEST_BASE_URL` or `BASE_URL` to `http://localhost:3000`. They are HTTP checks against a server that this investigation did not start. They are not browser end-to-end tests.

`tests/securityAudit.test.ts` was read in full. The SQL case does not query a database. The SSRF case calls `validateSafeUrl` only.

## Commands actually run

| Command | Result |
| --- | --- |
| `node -v` and `npm -v` | Node.js v24.21.0, npm 11.19.0. CI is configured for Node 20. |
| `npx tsc --noEmit` | Exit 0. No type errors. About 22 seconds. npm warned about an unknown `devdir` config. |
| `npx eslint . --max-warnings 0` | Exit 1. **133 problems: 46 errors, 87 warnings.** Errors include `react-hooks/set-state-in-effect` on client pages and `@typescript-eslint/no-explicit-any` in billing providers, avatar code, and tests. `npm run lint` is `eslint` with no warning cap, so errors still fail CI. |
| `npx tsx tests/securityAudit.test.ts` | Exit 0. Printed success for rate limit, AES-GCM round trip, seven blocked URLs, CSRF origin mismatch, and the trim-based SQL check. |

Not run, and why:

- `npm test`: the chain includes tests aimed at `localhost:3000` and tests that may touch a database if `DATABASE_URL` is present in the environment. This pass did not start the app and did not want seed writes against a developer database.
- `npm run build`: not run. Standalone output and `cacheComponents` remain unverified on a production build.
- `npm audit`: not run.
- Browser pass: not run. No dev server was started.
- Docker build and `kubectl`: not run.

## What typecheck does and does not prove

`strict` and `noUncheckedIndexedAccess` are on. `tsc` exit 0 means the TypeScript program typechecks, including routes and Prisma client types that are generated in `node_modules`. It does not prove runtime authorization, webhook signatures, or that a page’s `fetch` matches the handler.

ESLint errors show the lint job in `.github/workflows/ci.yml` would fail on this tree if GitHub runs it. That was not confirmed against GitHub.

## Coverage gaps

| Area | Tests on disk | Gap |
| --- | --- | --- |
| `x-user-id` impersonation | Not seen in the security script that was read | No test asserts 401 |
| Unsigned Stripe webhook | Not in that script | No test |
| Tenant isolation | `dashboardTenancyIsolation.test.ts` is in the npm chain | Contents not read. Do not assume it boots a database. |
| Credit race | `billingCredits.test.ts` in the chain | Concurrency not verified by this investigation |
| Render worker durability | None | No test that a restart keeps the job |
| Publisher approval gate | `approvalWorkflow.test.ts` in the chain | Publisher source does not filter on approval. A unit test of token HMAC can pass while dispatch ignores it |
| SEO | `seoValidation.test.ts` in the chain | Not run |
| Accessibility | Script, not axe in a browser | Not a WCAG run |
| Payments | `paymentSystem.test.ts` mutates `process.env` in the test process | Not run here. It is not a provider sandbox test unless it calls the network. The file imports were not executed |
| Playwright / Cypress | No dependency, no `playwright.config` | No browser regression suite |
| Migrations | No migration tests | Schema can drift |

## Quality gates that exist in CI

`.github/workflows/ci.yml` on push and pull request to `main` and `develop`:

1. `npm ci`, `prisma generate`, `npm run lint`, `npm run typecheck` on Node 20.
2. `npm audit --audit-level=high` in a separate job.
3. `npm test` with a fake `DATABASE_URL` pointing at `localhost:5432` and no Postgres service container in the workflow file. Tests that open Prisma will fail or follow their catch blocks. The workflow does not start Postgres.
4. Docker build of `Dockerfile` without pushing.

Given local eslint errors, job 1 would fail before tests. That is a verified static result, not a verified GitHub run.

## What must be tested before production

1. Anonymous `x-user-id` is rejected on every mutating route.
2. Stripe and Clerk webhooks reject missing signatures and do not write.
3. User A cannot read or write user B’s posts, videos, or projects.
4. Dispatch requires the cron secret and skips unapproved posts.
5. Credit deduction is conditional and idempotent per video id.
6. Checkout with a sandbox-prefixed key does not change `planTier` when `NODE_ENV=production`.
7. Render job survives a process restart or is refunded.
8. Onboarding requires a real Clerk user and creates one org.
9. Health readiness is 503 when Postgres is down.
10. A browser pass of sign-in, onboarding, studio empty state, and pricing error state after the demo seeders are removed.

## Lint and type commands for the next change

```
npx tsc --noEmit
npx eslint .
```

Fix the 46 eslint errors before treating CI as green. Do not weaken the rules to clear them.
