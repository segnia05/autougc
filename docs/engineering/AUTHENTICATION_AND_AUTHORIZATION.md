# Authentication and authorization

## Identity systems present

Three mechanisms exist. Only the first is what the product UI is built around. The other two still affect security.

| Mechanism | Where | What a caller gets |
| --- | --- | --- |
| Clerk session | `@clerk/nextjs` middleware and `auth()` / `currentUser()` | `userId`, optional `orgId`. `getAuthContext` maps that to Prisma. |
| `x-user-id` and `x-organization-id` headers | Middleware bypass and `getAuthContext` fallback | Treated as the user id if Clerk has no `userId`. |
| `autougc_session` HMAC cookie | `src/lib/auth/session.ts`, set by `POST /api/auth/dev-login` | A `SessionUser`. `getAuthContext` does not read this cookie. |
| `autougc_onboarded` cookie | Middleware only | Skips the sign-in redirect and the onboarding redirect for protected browser routes. It is not a session. |

`User.passwordHash` is unused. There is no password login.

## Clerk lifecycle

1. User opens `/sign-in` or `/sign-up`. Clerk components render. Fallback redirect env vars in `.env.example` point at `/onboarding`.
2. Middleware `clerkMiddleware` runs. For protected browser routes it reads `auth()`. If there is no Clerk `userId`, no `x-user-id` header or cookie, and no `autougc_onboarded=true` cookie, it redirects to `/sign-in?redirect_url=...`.
3. If the onboarded cookie is not `true` and the path is not `/onboarding`, middleware redirects to `/onboarding`. The cookie is the only onboarding gate. It is not tied to a `Project` row.
4. Middleware copies Clerk `userId` onto `x-user-id` when Clerk has a user. That overwrites a spoofed header only after the public-route check. The spoof is already honored for `auth.protect()` on non-public routes: if `x-user-id` is present, `auth.protect()` is skipped.
5. `getAuthContext` calls `auth()`. If that returns no `userId`, it reads `x-user-id` from the incoming request. This happens even when `auth()` succeeded with a null user. The header is not limited to an internal network.
6. The function loads `User` by that id. If missing, it creates the user, using `currentUser()` for email when Clerk has a session, otherwise `creator_<suffix>@autougc.com`.
7. If Clerk `orgId` is set and the organization is missing, it creates the organization and an owner membership. If the organization exists and the membership is missing, it creates an **editor** membership. Any authenticated Clerk user who can supply another org id becomes a member.
8. If no org id is present, it uses the user’s first membership, or creates `org_<id-without-user_-prefix>` with an owner membership and a free subscription at 0 credits.
9. The result is cached in process for 30 seconds.
10. If Prisma throws, the function returns a synthetic owner context with the requested id and does not fail the request. Handlers then treat the caller as authenticated.

Clerk webhooks (`src/app/api/v1/webhooks/clerk/route.ts`) upsert users, personal orgs, memberships, and deletions. Signature verification runs only when `CLERK_WEBHOOK_SECRET` **and** all three Svix headers are present. Otherwise the body is parsed as JSON and applied. `user.deleted` deletes the Prisma user. `organizationMembership.created` maps any role containing “admin” or “owner” to Prisma `admin`, not `owner`. Everyone else becomes `editor`.

## Browser route protection

Protected prefixes: `/onboarding`, `/dashboard`, `/campaigns`, `/studio`, `/brand`, `/radar`, `/analytics`, `/settings`.

Bypasses, all verified in `src/middleware.ts`:

- Header `x-user-id`, or cookie `x-user-id`, is enough to skip the sign-in redirect.
- Cookie `autougc_onboarded=true` is enough to skip sign-in and to satisfy the onboarding check.

A person can set that cookie in the browser and load the dashboard shell. The page will then call APIs. Those APIs are separately classified below.

## API protection

Public matchers (no `auth.protect()`):

`/api/v1/projects/scrape`, `/api/v1/onboarding`, `/api/v1/workspace`, `/api/v1/social`, `/api/v1/campaigns`, `/api/v1/analytics`, `/api/v1/videos`, `/api/v1/audio/synthesize`, `/api/v1/scripts/generate`, `/api/v1/videos/render/status`, `/api/v1/billing/plans`, `/api/v1/contact`, `/api/v1/webhooks`, `/api/health`, `/api/metrics`, `/api/auth`.

`/api/v1/videos` covers render and render status as well. `/api/v1/campaigns` covers approve, dispatch, blitz, edit, and auto-schedule.

Routes not on that list, including `/api/v1/billing/checkout`, `/api/v1/compliance/*`, and `/api/v1/devops/rollback`, call `auth.protect()` only when `x-user-id` is absent. Sending the header skips Clerk.

Handler checks are then inconsistent:

| Handler | Check | Gap |
| --- | --- | --- |
| `videos/render`, `characters/lipsync` | `getAuthContext` required, plus CSRF and rate limit | `getAuthContext` accepts `x-user-id`. |
| `analytics`, `videos`, `social/accounts`, `social/schedule` | `getAuthContext`, else `x-organization-id`, else latest organization in the database | Unauthenticated caller can land on the newest tenant, then the handler seeds data. |
| `projects/scrape` | CSRF and rate limit only | Optional `organizationId` writes a project into that org if any member exists. |
| `onboarding/complete` | Auth optional | Missing auth uses user id `usr_onboarded_founder`. |
| `campaigns/approve` POST | None | Body `scheduledPostId` updates any post. |
| `campaigns/dispatch-due` | Allows the call when `getAuthContext` returns a user, or cron secret matches, or `NODE_ENV` is not `production` | A spoofed `x-user-id` satisfies the user branch and runs the global publisher. GET calls POST. |
| `compliance/erasure` and `export` | `getAuthContext` | Spoofed user id anonymizes that user and zeroizes that org’s social tokens. Confirm email is not compared to the account email. |
| `billing/checkout` | Uses `authContext.orgId` or `x-organization-id` | Header org id is enough when middleware was skipped. |
| `devops/rollback` | Open when `NODE_ENV` is `development`, `test`, or unset. In production, bearer token compared to `DEVOPS_ROLLBACK_API_KEY` or the default `sec_devops_CHANGE_ME_KEY` | In-memory registry only, but the default key is in source and in `scripts/rollback.sh`. |

## Authorization and roles

`AuthContext.role` is loaded and returned. A repository search for `role ===` and `requireRole` in `src` found no enforcement. `viewer`, `editor`, `admin`, and `owner` can call the same handlers, including erasure, checkout, render, and account deletion.

Joining an existing organization without an invite is implemented in `getAuthContext` when `orgId` is present and membership is missing.

## Sessions

Clerk owns the browser session cookies. Configuration of Clerk session lifetime is in the Clerk dashboard, not in this repo.

`autougc_session` is HMAC-SHA256, 30-day expiry, `httpOnly`, `sameSite: lax`, `secure` only when `NODE_ENV=production`. The signing secret falls back to a string in source (`SESSION_SECRET` or `autougc-production-grade-session-secret-key-32chars`). `POST /api/auth/dev-login` mints an owner session for any JSON `userId` when `NODE_ENV !== "production"`. The route is on the public matcher. Because `getAuthContext` ignores this cookie, the dev cookie does not by itself authorize APIs. It is still an unauthenticated session mint for any non-production deployment.

OAuth `state` for social connect is HMAC-signed with `AUTH_SECRET` or a fallback string in `src/lib/social/oauth.ts`. TTL is 10 minutes. Comparison is not `timingSafeEqual`.

Approval links are HMAC with `APPROVAL_SECRET` or a fallback in `approvalTokens.ts`. They are single-use only when the token row exists. If the insert failed, `consumeApprovalToken` still updates the post. The stored column contains the token, not a hash.

## CSRF

`validateCsrfOrigin` checks `Origin` or `Referer` against `Host` or `NEXT_PUBLIC_APP_URL`. Localhost origins are always accepted. If both origin and referer are missing, the request is accepted when any of `authorization`, `x-user-id`, `stripe-signature`, `webhook-signature`, or `paddle-signature` is present. The header value is not validated there.

Most state-changing routes do not call this helper. GET `/api/v1/analytics` writes to the database, and GET is exempt from the CSRF helper anyway.

## Rate limiting

In-memory sliding window. Applied to scrape (15/min/IP), script generate (20/min/IP), render (10/min/org), lipsync, and blitz. IP comes from `x-forwarded-for` or `x-real-ip`, which a client can set if the proxy does not overwrite them. Identifier falls back to `ip:127.0.0.1`, so missing forwarded headers share one bucket.

Not applied to login, webhooks, dispatch, analytics, checkout, or erasure.

## Service credentials

Social tokens are encrypted with AES-256-GCM when `encryptToken` is used. The key is SHA-256 of `ENCRYPTION_SECRET` or a fallback string in `crypto.ts`. Seeded rows skip encryption.

`CRON_SECRET` is compared to `x-cron-secret` on dispatch. It is not required when an auth context exists or when `NODE_ENV` is not production.

## Protected resources

| Resource | Intended control | Actual control |
| --- | --- | --- |
| Dashboard HTML | Clerk session and onboarding cookie | Cookie or `x-user-id` bypass |
| Org projects, videos, posts | Membership | Often org id from auth context; sometimes latest org or raw id in the body |
| Render credits | Signed-in org balance | Same, plus in-memory balance if Prisma throws |
| Social tokens | Org member, encrypted at rest | Readable by any code path that loads the row; seeded rows are plaintext; erasure overwrites with the literal `[REVOKED_AND_ZEROIZED]` |
| Billing customer | Org owner | Any caller who can supply the org id |
| Approval link | Holder of HMAC token | HMAC with default secret if env is unset; POST approve ignores the token entirely |
| Metrics and health | Usually internal | Public matcher |

## What was not verified

Clerk dashboard settings (organizations enabled, webhook endpoint actually registered, session lifetime), whether production has `CLERK_SECRET_KEY` set, and whether a deployed edge runtime changes `auth()` behavior. The fallback comment in `getAuthContext` mentions edge. This middleware file imports Node-oriented observability modules; whether it stays on the Node runtime in Next 16.4.3 was not proven by a build.
