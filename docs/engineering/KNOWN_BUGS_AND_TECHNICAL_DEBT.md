# Known bugs and technical debt

Each item is something the source does, not a guess about a future outage. Security issues are listed again only when they are also product bugs. The full security write-up is `SECURITY_AUDIT.md`.

## Broken or misleading behavior

| Item | Evidence | User-visible result |
| --- | --- | --- |
| Calendar delete does nothing useful | `InteractiveMonthlyCalendar.tsx` fetches `DELETE /api/v1/social/schedule?id=`. `schedule/route.ts` exports POST and GET only. | Delete fails with 405. |
| Analytics invents performance | `GET /api/v1/analytics` creates accounts and writes view counts such as 18450, 12890, and 8320, or creates published posts. | The analytics page shows a business that has not happened. |
| Videos and schedule GET seed rows | Prisma creates in `videos/route.ts` and `social/schedule/route.ts` when lists are empty. | Vault and calendar fill themselves. |
| Approval “mark published” writes fake engagement | `campaigns/approve` POST sets views 1420, likes 118, shares 24, comments 9. | A button press creates metrics. |
| Publisher ignores approval | `processScheduledPostsOnce` filters `pending` and `scheduledFor` only. | Approved and unapproved posts both go out. |
| JIT render is a sample file | Missing video URL is replaced with Google’s `ForBiggerBlazes.mp4` and status `completed`. | A “published” ad can be an unrelated sample video. |
| Plaintext tokens crash or stick the worker | Decrypt runs before the mock check. Seeded tokens are not AES-GCM. The loop’s outer catch returns. Claimed rows stay `processing`. | Dispatch stops and posts freeze. |
| Voiceover is silent | `ttsProvider.ts` sets `audioUrl` to `""`. | No speech track unless Remotion ignores audio. |
| Credit badge is decorative | `AppSidebar` passes defaults 50, 250, and 20 percent. | The shell does not show the ledger. |
| Scale credits disagree | `stripe.ts` scale `monthlyCredits: 180`. `credits.ts` and checkout mock use 150. Prices disagree with `.env.example` names. | Customers can be charged and credited on different tables. |
| Free tier disagrees | Schema default 3. `getAuthContext` and Clerk webhook create 0. Comment in the webhook says 20 initial credits. The code sets 0. | New users cannot render. The comment is stale. |
| Stripe renewal increments; Polar refresh resets | `grantCredits` uses `increment`. `refreshSubscriptionAllowance` sets the balance to the allowance. | The same plan behaves differently by provider. |
| Checkout mock upgrades for sandbox key prefixes | `billing/checkout/route.ts` | A non-production key left in env grants the plan with no payment. |
| Shared onboarding user | `usr_onboarded_founder` | Anonymous completes collide. |
| Onboarding failure still opens the app | `onboarding/complete` catch returns `success: true` and sets `autougc_onboarded`. The cookie is not `httpOnly`. `autougc_org_id` is also readable by script. | A failed save, or any person who sets the cookie, passes the dashboard gate. |
| Latest-organization fallback | `findFirst` by `createdAt` | A logged-out caller mutates the newest tenant. |
| `/radar` is a redirect | `radar/page.tsx` | Competitor radar UI does not exist. |
| Blog has no article routes | Only `blog/page.tsx` | Cards do not open stories. |
| Missing media | `public/` has no mp4 or jpg in the workspace. Paths like `/videos/creator-sarah.mp4` are gitignored. | Player 404s on a clean checkout. |
| Health readiness is 200 when Postgres fails | `health/route.ts` | Orchestrators keep sending traffic. |
| Middleware metrics always label 200 | `middleware.ts` `grafana.httpRequestsTotal.inc({ status: 200 })` | Dashboards under-count errors. |
| Dockerfile standalone output | Config has no `output: "standalone"` | Image build is likely broken. Not executed. |
| Deploy workflow does not deploy | `deploy.yml` echo steps | A version tag pushes an image and does not roll the cluster. |
| Two hosts | `autougc.ai` and `autougc.com` | Links and canonicals split. |
| `getAuthContext` swallows database errors and returns owner | end of `resolveAuthContextFromDb` | The app looks signed in while every write fails or hits the dev balance map. |

## Incomplete implementations

- Redis is deployed in Compose and named in secrets. No client in `src`.
- BullMQ is described in `.agents/rules/fullstack_engineering_standards.md` and in comments. The queue is a `Map`.
- Remotion Lambda config is unused by the render route.
- `mediaStorage.ts` can upload to S3 or R2. The render engine writes local disk instead.
- `@neon/config` and `@neon/env` are dependencies and are not imported.
- `User.passwordHash` and `emailVerifiedAt` are unused.
- `creator_personas`, `creator_stems`, and `voice_models` are not written by the routes that were searched. The UI uses `creators/registry.ts`.
- `retentionManager` is not called from a route or a cron in the inventory.
- `validateEnvironment` is not called at boot.
- `Idempotency-Key` header from the project standard is not implemented on render or checkout.
- Role field is never authorized.
- Server Actions: none.
- Official Sentry, PostHog, and Datadog SDKs: not installed. Custom clients stand in.
- Instagram publish uses `graph.facebook.com` with an Instagram OAuth config. Likely the wrong API for the token type. Not executed against Meta.
- Gemini model names `gemini-3.8-flash` and `gemini-3.5-flash` are in source. If the API does not serve those ids, the catch path returns fallback copy. Not called.
- Contact storage: no `Contact` model in Prisma. The route cannot be persisting to a table that does not exist unless it only sends email or logs. Unverified beyond the absence of a model.
- `scripts/rollback.sh` audit URL is `localhost`.

## Duplicated logic

- Organization fallback `findFirst` copied across analytics, videos, accounts, schedule, and workspace.
- Plan catalogs in `stripe.ts`, `TIER_CREDIT_ALLOWANCES`, and checkout `allowances`.
- Demo social account creation copied in analytics, schedule, approve, and videos.
- Session HMAC in `session.ts` and a second HMAC for OAuth state and a third for approval tokens, each with its own fallback secret.
- Observability wrappers reimplement tools that already have SDKs, while still being incomplete.

## Error handling debt

Many `catch` blocks log and continue: Clerk webhook, Stripe subscription update, render DB insert, publisher, erasure steps, onboarding persistence during scrape. The HTTP status then says success. Operators cannot tell a failed grant from a succeeded one without reading logs. Clients cannot tell a saved video from a fallback URL.

## Testing debt

The security script asserts a SQL-injection victory without a query. Audit scripts that need `localhost:3000` are in `npm test` ahead of or among unit scripts, and CI does not start the server or Postgres. Nine test files are not in `npm test`. ESLint currently reports 46 errors. Typecheck is clean.

## Documentation debt

`docs/ARCHITECTURE.md` and `plan/` were not used as evidence. They can disagree with this directory. After the next code change, update the engineering file that describes that behavior. `backupManager` and the webhook comments overstate what the code guarantees. Those comments are part of the debt: a reader who trusts them will skip the fail-open branch.

## Dead or risky compatibility

- `cacheComponents` and `partialPrefetching` may or may not be valid in 16.4.3. Build was not run.
- Prisma client 6.19.3 is installed from a `^6.4.1` range. Lockfile is the pin. A future `npm update` can move Prisma inside the range.
- Node on the investigation machine is 24. CI is 20. Do not assume Node 24-only APIs are safe; the code does not appear to need them. `@types/node` is `^20`.
