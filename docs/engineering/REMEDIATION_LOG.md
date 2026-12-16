# Remediation log

Date: 4 December 2026. This file records source changes made after the initial engineering audit. It does not replace that audit. Anything not listed here is unchanged.

## Implemented in source

Identity:

- `getAuthContext` reads only the Clerk session. A request header or cookie named `x-user-id` no longer creates a user.
- A Clerk organization id is used only when the user is already a member, or when that organization row does not exist yet and is created for them. Joining an existing organization without a membership returns 403.
- A database failure returns null. It no longer invents an owner session.
- Middleware no longer treats `x-user-id` or `autougc_onboarded` as a signed-in user. Protected pages require Clerk. Protected APIs call `auth.protect()`.
- Inbound `x-user-id` and `x-organization-id` are stripped before Clerk's ids are set for tracing.
- Product APIs are no longer on the public matcher. Exceptions: scrape, billing plans, contact, webhooks, health, metrics (token), dev-login, and `POST /api/v1/campaigns/dispatch-due` (cron secret). Approval email links remain public for GET only.

Tenant data:

- Analytics, videos, social accounts, and the schedule GET no longer insert sample rows.
- Schedule POST requires a completed video and a connected account in the same organization. It does not create mock accounts or scripts.
- Schedule DELETE removes a pending or held post in the caller's organization.
- Dashboard approval POST requires an editor or higher and only updates that organization's post. It no longer writes fake view counts or creates accounts.
- Public scrape no longer writes a project for an `organizationId` in the body.
- Onboarding requires a Clerk session, writes the project onto that session's organization, sets an `httpOnly` onboarded cookie only after a successful save, and returns an error if the save fails.
- Workspace GET no longer loads whichever project matches a brand cookie.

Credits and webhooks:

- Credit deduction uses `updateMany` with `creditsRemaining >= amount`, so two concurrent requests cannot both pass a prior read.
- A repeated render reference does not deduct twice when a prior `render_deduction` ledger row exists.
- Grants no longer succeed from an in-memory map when Postgres is down.
- Stripe and Clerk webhooks reject missing signatures. Polar and Paddle webhooks reject a missing secret and no longer accept unsigned JSON for mock secret prefixes.
- Checkout no longer upgrades a plan because the API key starts with a sandbox prefix.

Publishing:

- Dispatch runs only with `CRON_SECRET` via `x-cron-secret`. GET no longer triggers it.
- The worker publishes only posts that do not require approval, or that are approved.
- A missing render is an error. The sample MP4 URL is not substituted.
- TikTok, Instagram, and YouTube return a failure when credentials or decryptable tokens are missing. YouTube does not report a successful upload.

Other:

- Health readiness is HTTP 503 when `SELECT 1` fails.
- Metrics require `METRICS_TOKEN`.
- Scrape fetch uses `redirect: "manual"` and rejects 3xx responses.
- `robots.ts` disallows application routes. The sitemap no longer lists `/studio` and no longer sets `lastmod` to the request time.
- The sidebar credit badge uses the credits and plan passed from the page. The hard-coded 50 / 250 display is gone.
- Erasure requires the owner role and a confirmation email that matches the session. Export requires owner or admin. Social tokens were already omitted from the export select.

## Local verification

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Passed after these edits |
| `npx tsx tests/authContext.test.ts` | Passed. Header impersonation returns null |
| `npx tsx tests/billingCredits.test.ts` | Plan prices passed. Ledger grant was skipped because this machine had no accepting database |
| `npx tsx tests/securityAudit.test.ts` | Passed. Its SQL section still does not query a database |
| Browser walkthrough | Not run |
| `next build` | Not run |
| `npm test` full chain | Not run |
| `npx eslint .` | Not re-run for the whole repo. The earlier full run had 46 errors that this change did not aim to clear |

## Still open

- Live Polar, Clerk, Gemini, TikTok, and Instagram calls were not executed with real credentials.
- YouTube upload still returns a failure. Voice synthesis still does not produce an audio file.
- The Dockerfile still expects a standalone Next build, and the deploy workflow still prints commands instead of applying them.
- Pricing, blog, brands, and the tools index are still client components. The homepage and the template index are server components.
- P3 was not expanded. The render queue is now a Postgres table, which is the precondition for more than one web replica. The Kubernetes manifest stays at 3 replicas. Lambda rendering was not turned on. No new programmatic URLs were added, because this catalog does not yet have unique source data per additional URL.
- This pass was not verified in a browser, with `next build`, or against a live database. `tsc` and `eslint . --quiet` passed on the machine that made the edits.

## Added in the follow-up pass

- In-source secret fallbacks were removed from encryption, OAuth state, session cookies, approval tokens, the Stripe client, the rollback API, and the rollback script. Missing values throw or deny the request.
- Polar is the only checkout provider. The Stripe and Paddle webhook routes return HTTP 410 and do not grant credits. Credit allowances come from `src/lib/billing/planCatalog.ts`.
- Render jobs are inserted into `render_jobs` before the HTTP 202 response. The worker claims a queued row, renders, uploads through `uploadMediaBuffer`, and refunds the credit if rendering fails. Production does not fall back to writing public files when object storage is not configured.
- `prisma/migrations/20261204170000_init/migration.sql` is the initial schema, including `render_jobs` and a non-negative credit check. It was not applied to a database.
- `npx eslint . --quiet` exits 0. Two billing SDK files keep an explicit `any` disable because the provider payloads are wider than the SDK types.
- The homepage and `/templates` render on the server. The template filters are links and a GET form. The dashboard shows an empty state when there are no accounts and no posts.
