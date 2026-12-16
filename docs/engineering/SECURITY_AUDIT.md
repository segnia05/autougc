# Security audit

## Remediation status (4 December 2026, later the same day)

The findings below describe the repository as first inspected. A follow-up change closed the identity and tenant-write holes in source. Read `REMEDIATION_LOG.md` before treating a finding as still present. Items not named there are unchanged.

What the follow-up change verified locally: `npx tsc --noEmit` passed, and `tests/authContext.test.ts` now asserts that `x-user-id` is ignored. It did not include a browser session, a live database, or a production deploy.

---


Scope: static review of this repository on 4 December 2026. No exploit payloads were sent to a running server. No production credentials were read. `.env` files were not opened. Findings are defects in the source, not confirmed incidents.

Severity:

- P0: an unauthenticated or loosely authenticated caller can change another tenant’s data, grant credits, or pass as an arbitrary user, using the code as written.
- P1: production-breaking or exploitable if a common misconfiguration is present, or integrity is wrong under concurrency.
- P2: defense in depth, incomplete control, or misleading security control.
- P3: hygiene.

The local test `tests/securityAudit.test.ts` passed. Its SQL section only checks that `trim()` does not alter a payload string. It does not exercise Prisma. Its SSRF section checks the hostname filter, not redirect or DNS behavior. A green run of that file is not evidence that the issues below are fixed.

## P0 — Caller-supplied user id is an identity

**Evidence.** `src/lib/auth/getAuthContext.ts` uses `request.headers.get("x-user-id")` when Clerk `auth()` yields no user id. `src/middleware.ts` skips `auth.protect()` when `x-user-id` is present, and treats that header or a cookie of the same name as a signed-in browser user.

**Impact.** Anyone who can reach the app can supply a victim’s Clerk user id and receive that user’s `AuthContext`, or supply a new id and auto-provision an owner workspace. Routes that only call `getAuthContext` are then acting as that user. Combined with public matchers, no Clerk session is required.

**Fix.** Delete the header fallback in production. Middleware should set an internal header only after Clerk `auth()` returns a user, and should strip any inbound `x-user-id`. Handlers should use `auth()` directly. Add a test that an anonymous request with `x-user-id` is 401.

**Test.** Unauthenticated POST to a protected handler with `x-user-id` set to a known user returns 401 and writes nothing.

## P0 — Stripe and Clerk webhooks accept unsigned events

**Evidence.** `src/app/api/v1/webhooks/stripe/route.ts`: verification runs only when `webhookSecret && signature`. Otherwise `JSON.parse(rawBody)` is the event. `src/app/api/v1/webhooks/clerk/route.ts`: verification runs only when the secret and all Svix headers are present. Otherwise the JSON is applied, including `user.deleted`.

**Impact.** With or without the secret configured, omitting the signature header takes the parse branch. A caller can send `checkout.session.completed` with `metadata.organizationId` and grant credits, or delete a user. `grantCredits` creates an organization if the id is new.

**Fix.** If the secret is missing, return 500 and do not parse. If the signature header is missing or invalid, return 400. Do not grant credits from metadata unless the Stripe object is retrieved from the Stripe API with the secret key.

**Test.** POST a checkout event with no `stripe-signature` and expect 400 and no `credit_transactions` row.

## P0 — Approval POST and several writes are not tenant scoped

**Evidence.** `POST /api/v1/campaigns/approve` updates `scheduledPost` by id from the body. It is on the public campaign matcher. `GET /api/v1/analytics` and the same pattern in videos, accounts, and schedule use `organization.findFirst({ orderBy: { createdAt: "desc" } })` when no auth org is present, then insert or update that tenant’s rows. `POST /api/v1/projects/scrape` inserts into `organizationId` from the body when any member exists.

**Impact.** Cross-tenant read and write: fake analytics, fake social accounts, project injection, and approval or `mark_published` of another org’s post. `mark_published` also writes fabricated engagement counts.

**Fix.** Require a resolved membership for every mutating handler. Filter every query by that `organizationId`. Remove demo seeding from GET handlers. Pass organization id only from the server session.

**Test.** User A’s token cannot update user B’s post id. Anonymous GET `/api/v1/analytics` returns 401 and inserts zero rows.

## P0 — Dispatch runs the global publisher

**Evidence.** `src/app/api/v1/campaigns/dispatch-due/route.ts` proceeds when `getAuthContext` returns a value. That function returns a value for any `x-user-id`. Outside production it proceeds with no secret. The worker loads due posts with no `organizationId` filter and no `approvalStatus` filter. GET invokes POST.

**Impact.** One request can publish or mock-publish every due post, deduct credits, and mark videos completed with a sample MP4 URL.

**Fix.** Require `CRON_SECRET` in every environment, compare it with `timingSafeEqual`, and reject browser sessions. Do not publish rows that are `awaiting_approval` or `requireApproval && approvalStatus !== "approved"`.

**Test.** Request without the cron header returns 401 in development and production. An unapproved pending post is not selected.

## P0 — Hard-coded secrets fall back to source strings

**Evidence.** Fallbacks in `session.ts`, `crypto.ts`, `oauth.ts`, `approvalTokens.ts`, and `devops/rollback/route.ts` (`sec_devops_CHANGE_ME_KEY`, also in `scripts/rollback.sh`). `stripe.ts` constructs a client with `sk_test_mock_stripe_secret_key_autougc` when `STRIPE_SECRET_KEY` is unset. `docker-compose.yml` contains a local database password in the repo.

**Impact.** If production boots without the env vars, tokens and approval links are signed with public strings. Anyone can forge an approval HMAC for a known post id. OAuth state can be forged. The rollback bearer is known. Compose’s password is a local default; do not reuse it anywhere else.

**Fix.** Fail startup when `ENCRYPTION_SECRET`, `APPROVAL_SECRET`, `AUTH_SECRET`, `SESSION_SECRET`, `CRON_SECRET`, webhook secrets, and `DEVOPS_ROLLBACK_API_KEY` are missing or equal to the known defaults. Remove fallbacks.

**Test.** Boot with an empty env and expect the process to exit before listening. Forge an approval token with the old default string and expect rejection.

## P1 — Erasure and export are account-takeover primitives

**Evidence.** Both routes trust `getAuthContext`. Erasure does not check that `confirmEmail` matches `authContext.email`. It overwrites every social token in the org and anonymizes the user. Export loads social account rows for the org.

**Impact.** Chained with the header identity bug, this is remote destruction and token theft. Even after the header bug is fixed, any member role, including a viewer who was auto-added, can erase the org’s tokens. Export may return ciphertext that is decryptable with the server key if the handler returns those columns. Confirm the JSON body before shipping. The route’s `findMany` was seen without a `select` that drops tokens in the section read.

**Fix.** Owner-only. Match the confirmed email. Do not return token columns. Delete or crypto-shred with a key that is discarded, and delete Clerk via the Clerk API. Stop returning a certificate that claims NIST wipe while rows remain.

**Test.** Viewer receives 403. Owner with the wrong email receives 400. Response JSON has no `encryptedAccessToken`.

## P1 — Webhook fail-open for Polar and Paddle mock prefixes

**Evidence.** `polarProvider.ts` skips Svix when the secret is empty or starts with `whsec_mock` or `polar_whsec_test`. `paddleProvider.ts` skips HMAC for an empty secret or `pdl_whsec_test` / `whsec_mock`. Checkout treats access tokens starting with `polar_at_sandbox_test` or `pdl_nt_sandbox_test` as a free upgrade.

**Impact.** A test prefix left in a production env grants plans and accepts unsigned webhooks.

**Fix.** Mock branches only when `APP_ENV=development` or `NODE_ENV=test`. Production empty secret returns 500.

**Test.** Production-mode unit test with a sandbox-prefixed key returns 503 and does not upsert `planTier`.

## P1 — Credit races and double grants

**Evidence.** `deductCredit` reads `creditsRemaining` and later `decrement`s. Two transactions can both pass the check. Stripe checkout grants and then sets the balance, and invoice success grants again. `reference_id` is not unique.

**Impact.** Negative balances or duplicate paid credits.

**Fix.** `UPDATE subscriptions SET credits_remaining = credits_remaining - $amount WHERE organization_id = $id AND credits_remaining >= $amount`. Unique `(organization_id, reason, reference_id)` for grants. One function for renewal, used by every provider.

**Test.** Two concurrent deductions of the last credit: one success, balance 0. Replay the same Stripe event id: one ledger row.

## P1 — SSRF filter is hostname-only

**Evidence.** `validateSafeUrl` checks the URL string. `scrapeUrl` then uses `fetch`, which follows redirects. DNS rebinding, decimal IPs, IPv6 unique-local addresses, and a public URL that redirects to `169.254.169.254` are not covered. The scrape route is unauthenticated aside from a weak CSRF check and an in-memory rate limit. `screenshotService` asks Microlink to fetch the same URL, which moves the fetch to a third party. The image URL returned by Microlink is fetched again without a host allow-list.

**Impact.** The server can be used to request internal HTTP services if a bypass of the string filter exists. This is a real gap, not a demonstrated callback to a cloud metadata address in this review.

**Fix.** Resolve DNS and reject private ranges. Disable redirects or re-check every hop. Allow-list Microlink image hosts. Require an authenticated org and a tighter rate limit.

**Test.** A public URL on a test server that 302s to `http://127.0.0.1` is rejected and produces no project row.

## P1 — Onboarding shared user id

**Evidence.** `onboarding/complete` uses `usr_onboarded_founder` when auth is missing. The route is public.

**Impact.** Anonymous callers share one user row and can create projects under brand-derived orgs, or collide on the fixed user.

**Fix.** Require a Clerk session before complete. Never use a constant user id.

**Test.** Logged-out POST returns 401.

## P1 — `getAuthContext` adds the caller to any org id

**Evidence.** When `resolvedOrgId` exists and membership does not, the code creates an editor membership.

**Impact.** A real Clerk user who can set an active organization id, or an attacker using the header bug, joins the victim org.

**Fix.** Create memberships only from verified Clerk organization webhooks. If the membership is missing, return 403.

**Test.** User without a membership who passes another org id gets 403 and no new `organization_members` row.

## P1 — CSRF helper trusts `x-user-id` and is unused on most writes

**Evidence.** `csrf.ts` lines that accept a missing origin when `x-user-id` is set. Approve, schedule, onboarding, checkout, erasure, analytics GET, and dispatch do not use the helper. Analytics mutates on GET.

**Impact.** Browser CSRF against cookie-authenticated writes where the helper is absent. The header bypass makes the helper itself weak.

**Fix.** SameSite cookies are not enough for every future cookie. Require origin checks on every cookie-authenticated mutation. Stop mutating on GET.

**Test.** Cross-site POST from another origin to schedule and erasure returns 403.

## P1 — Readiness lies and error details leak

**Evidence.** Health returns HTTP 200 when the database check throws (`degraded` is still “healthy” for the status code). Rollback, scrape, checkout, erasure, and dispatch return exception strings.

**Impact.** A bad database stays in rotation. Clients and logs can see internal errors. Rollback’s 500 body includes `error.message`.

**Fix.** Readiness returns 503 when `SELECT 1` fails. Client errors use a stable code. Log the stack server-side.

**Test.** Stop Postgres and expect `/api/health` to return 503. Liveness can stay 200.

## P2 — Roles are stored and ignored

No handler checks `owner` or `admin`. Viewers can render, connect accounts, and call erasure once they have a context.

## P2 — Rate limits are per process and IP-spoofable

`x-forwarded-for` is trusted. Limits do not cover auth, webhooks, or dispatch. Multiple replicas multiply the budget.

## P2 — Approval token stored in full; default secret; non-constant compare

`token_hash` contains the bearer token. HMAC compare uses `!==`. If the database is copied, unused links are live. Default `APPROVAL_SECRET` makes forgery trivial.

## P2 — In-memory security controls

Rate limit, auth cache, and idempotency cache reset on deploy and are not shared. Stripe’s database idempotency row is the exception.

## P2 — Security headers and XSS surface

No CSP. Template pages use `dangerouslySetInnerHTML` for JSON-LD built from the static catalog. That catalog is not user input today. If slugs or FAQs become user content, this needs encoding. Approval HTML interpolates caption and handle into HTML in `renderSuccessHtml` (the function continues in the approve route). Those strings can come from the database. Treat that as an XSS sink if captions are user-controlled. The HTML builder was not quoted in full; verify escaping before launch.

## P2 — `dev-login` and dev cookie

`POST /api/auth/dev-login` is public and disabled only when `NODE_ENV===production`. A staging deploy with `NODE_ENV=development` mints an owner cookie. The cookie is not what `getAuthContext` reads, so the blast radius is the session helper’s consumers. `GET /api/auth/session` was not fully read.

## P2 — Dependency audit not executed

CI runs `npm audit --audit-level=high`. This investigation did not run `npm audit`. No statement about known CVEs.

## P3 — Metrics endpoint is public

It exposes process-local counters, including paths. Low sensitivity today because the registry is not a full APM.

## P3 — `password_hash` column

Unused. Remove it so a later feature does not store passwords beside Clerk without a design.

## What is in decent shape

- Prisma queries that were inspected use the query API or a tagged `SELECT 1`. No `$queryRawUnsafe`.
- AES-GCM for tokens that actually go through `encryptToken`, with a random IV and auth tag. The local round trip test passed.
- OAuth state includes a nonce and a 10 minute expiry when the secret is real.
- Publisher claim uses `updateMany` on status so two workers do not both move the same pending row.
- Dockerfile runs as uid 1001. Kubernetes manifest drops capabilities and sets `readOnlyRootFilesystem`. That filesystem setting conflicts with writing renders to disk, which is a reliability bug and also means the manifest and the code disagree.
- Polar webhook rejects missing Svix headers. That path is stricter than Stripe.

## Suggested verification order

1. Header identity and webhook signatures, with a database and no external payment call.
2. Tenant filters on analytics, approve, scrape, and dispatch.
3. Credit conditional update under concurrency.
4. SSRF redirect test against a local stub, not against cloud metadata.
5. Then CSP, rate limit store, and role checks.
