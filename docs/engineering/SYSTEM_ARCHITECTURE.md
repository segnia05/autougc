# System architecture

## Shape

AutoUGC is one Next.js application. The browser, route handlers, Prisma, and in-process background work share a single Node deployment. There is no service mesh, no worker deployment, and no Redis client in `src` even though Compose and the Kubernetes secret template define `REDIS_URL`.

```
                    +---------------------------+
                    | Clerk (hosted identity)   |
                    +-------------+-------------+
                                  |
User browser -- HTTPS --> Next.js middleware
                                  |
                    +-------------+-------------+
                    | App Router pages (mostly  |
                    | client) and /api/v1       |
                    +------+------+------+------+
                           |      |      |
                      Prisma   Gemini   Polar / Paddle / Stripe
                           |             Social OAuth APIs
                           |             Resend, Microlink, Hedra,
                           v             Sync Labs, Replicate, S3/R2
                    PostgreSQL
                    (Neon or Compose Postgres 16)
```

Remotion rendering is a child `node scripts/renderUgcCli.mjs` process spawned from the web server, writing `public/renders/<id>.mp4`.

## Frontend and backend separation

The split is HTTP inside one codebase:

- Pages hold UI state in React `useState` / `useEffect`. There is no Redux, Zustand, SWR, or TanStack Query, despite `.agents/rules/fullstack_engineering_standards.md` recommending SWR or TanStack Query.
- Persistence and provider calls sit in route handlers and `src/lib`.
- Shared types exist in places (`AuthContext`, Zod request schemas, Remotion props, billing types). They are not a generated end-to-end contract.

Workspace identity on the client is also stored in `localStorage` (`autougc_brand_name`) and the cookie `autougc_onboarded`. Those are not authoritative. The database is, when the handler actually scopes by `authContext.orgId`.

## Major services inside the process

| Service | Implementation | Shared across replicas? |
| --- | --- | --- |
| Identity resolution | `getAuthContext` | No. Cache is in-memory for 30 seconds. |
| Credits | `credits.ts` transactions plus `devBalances` map | Database yes. Fallback map no. |
| Render queue | `jobQueue` | No. Polling another replica returns nothing. |
| Rate limit | `rateLimit.ts` Map | No. |
| Idempotency cache | `cacheManager` plus `IdempotencyKey` rows for Stripe | Cache no. Stripe row yes. Polar idempotency is cache-only. |
| Metrics | `grafana.ts` counters | No. Middleware records status `200` before the handler finishes. |
| Social dispatch | `processScheduledPostsOnce` | Claim uses `updateMany` on `publishStatus=pending`, which is safe across replicas if they share Postgres. The trigger is an HTTP route, not a deployed worker. |
| Rollback registry | `rollbackManager` memory | No. `scripts/rollback.sh` is the only piece that calls `kubectl`. |

## Architectural decisions visible in code

1. **App Router, route handlers, no Server Actions.** All mutations the UI performs are `fetch` calls. That makes CSRF and auth a per-route problem. Only scrape, script generate, render, lipsync, and blitz call `validateCsrfOrigin`.
2. **Clerk is the product identity, but the database primary keys are Clerk ids stored as strings.** `User.id` and often `Organization.id` are Clerk ids (`user_...`, `org_...`) or synthetic ids (`org_${userId}`, `usr_onboarded_founder`). They are not database-generated UUIDs, even though the Prisma default is `@default(uuid())`. Callers pass ids in.
3. **Organization is the tenant.** Projects, videos, social accounts, campaigns, scheduled posts, subscriptions, and credit lines hang off `organizationId`. Roles exist on `OrganizationMember` and are never checked by route handlers.
4. **Credits are a balance column plus a ledger.** `Subscription.creditsRemaining` is the hot balance. `CreditTransaction` is an append log. The balance update is not a conditional `UPDATE ... WHERE credits_remaining >= amount`, so concurrent deductions can pass the read check and both decrement.
5. **Payments have three writers.** Checkout uses Polar or Paddle. Stripe webhooks still upsert the same `Subscription`. Mock checkout keys that start with `polar_at_sandbox_test` or `pdl_nt_sandbox_test` write the plan without a charge.
6. **Demo data is written by read endpoints.** Analytics, videos, schedule, and accounts create rows when the tenant looks empty. That is an architectural choice currently in production code paths, not a fixture runner.
7. **Failure is often swallowed.** Database errors in webhooks, render persistence, onboarding, and the publisher become `console.warn` and HTTP 200 or a mock payload. The standards file asks for a `{ success, error: { code, message } }` envelope. Handlers do not follow one envelope.

## What is not decided by a running system

- No ADR directory exists in the repo. `.agents/skills/elite-saas-engineering/templates/adr-template.md` is a template only.
- `validateEnvironment` in `src/lib/devops/envConfig.ts` is not imported by `middleware.ts`, `layout.tsx`, or `src/db/client.ts`. Boot does not fail on missing secrets.
- Kubernetes manifests describe three replicas, a read-only root filesystem, and Prometheus scrape of `/api/metrics`. The Next config does not set `output: "standalone"`, which the Dockerfile copies. The deploy workflow prints echo statements instead of applying manifests. Treat the cluster as declared, not verified.

## Coupling that will matter when changing behavior

- Any change to `getAuthContext` changes every authenticated handler and the onboarding fallback.
- `Subscription` is shared by Stripe, Polar, Paddle, mock checkout, render deduction, and the JIT publisher. Credit numbers must be changed in `stripe.ts`, `credits.ts`, and `checkout/route.ts` together or the ledger drifts.
- Middleware public matchers duplicate authorization. Removing a matcher does nothing if the handler still trusts `x-user-id`. Adding a matcher without a handler check opens the route.
- Client pages assume GET `/api/v1/social/schedule` and GET `/api/v1/analytics` return a populated workspace. Tightening those handlers to stop seeding will make the dashboard look empty until real writes exist. That is the correct product behavior and a visible UX change.
