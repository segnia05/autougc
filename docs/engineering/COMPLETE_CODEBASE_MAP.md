# Complete codebase map

Verified by file inventory on 4 December 2026. Counts below are files matched under `src/` and `tests/`. Generated folders (`node_modules`, `.next`) and ignored media are excluded.

## Top level

| Path | Responsibility |
| --- | --- |
| `src/app` | App Router pages, layouts, and route handlers. 65 TypeScript files. |
| `src/components` | Client UI: layout, studio, dashboard, onboarding, auth, billing, compliance, tools. |
| `src/lib` | Domain modules: auth, billing, AI, video, social, scraper, security, observability, compliance, cache, queue. 57 TypeScript files. |
| `src/db/client.ts` | Singleton Prisma client. Exports both `db` and `prisma`. |
| `src/remotion` | Remotion composition `UgcAdComposition` and overlay components. |
| `src/workers/socialPublisher.ts` | Due-post dispatcher. Not a separate process. |
| `src/middleware.ts` | Clerk middleware, route classification, trace headers. |
| `prisma/schema.prisma` | Full relational model. No `prisma/migrations` directory. |
| `tests/` | 40 `tsx` scripts. `npm test` runs 31 of them in a shell chain. |
| `scripts/` | Remotion CLI, stock-clip helpers, `rollback.sh`. |
| `k8s/` | Deployment, service, ingress, HPA, configmap, secrets template, Prometheus alerts. |
| `.github/workflows/` | `ci.yml`, `deploy.yml`. |
| `docs/` | Older product notes. This `docs/engineering/` set is the engineering record from this investigation. |
| `.agents/` | Agent skills and engineering standards. Not loaded by the Next.js runtime. |
| `public/` | Default SVGs plus gitkeep paths for renders, uploads, and videos. No image or mp4 files are present in the workspace. |
| `dashboards/autougc-saas-dashboard.json` | Grafana dashboard JSON. |
| `prometheus.yml` | Prometheus scrape config used by Compose. |

## Application entry points

| Entry | File | Notes |
| --- | --- | --- |
| HTTP server | Next.js `src/app` | `npm run dev` / `next start`. Dockerfile expects `node server.js` from a standalone build. |
| Middleware | `src/middleware.ts` | Runs on non-static paths and all `/api` routes. |
| Root layout | `src/app/layout.tsx` | Fonts, metadata, `ClerkProvider`, Sentry boundary, PostHog provider. |
| Database | `src/db/client.ts` | `new PrismaClient()`. Uses `DATABASE_URL`. `directUrl` is only in the Prisma datasource for migrations. |
| Background work | In-request | `jobQueue` ticks inside the web process. `POST /api/v1/campaigns/dispatch-due` runs the publisher inline. No cron definition exists in the repo. |

## Route map

Browser routes found:

| Path | File | Rendering |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Client |
| `/sign-in/[[...sign-in]]` | Clerk | Client auth shell |
| `/sign-up/[[...sign-up]]` | Clerk | Client auth shell |
| `/sso-callback` | `src/app/sso-callback/page.tsx` | Client |
| `/onboarding` | `src/app/onboarding/page.tsx` | Client |
| `/dashboard` | `src/app/dashboard/page.tsx` | Client |
| `/campaigns` | `src/app/campaigns/page.tsx` | Client |
| `/studio` | `src/app/studio/page.tsx` | Client |
| `/brand` | `src/app/brand/page.tsx` | Client |
| `/analytics` | `src/app/analytics/page.tsx` | Client |
| `/radar` | `src/app/radar/page.tsx` | Server redirect to `/contact` |
| `/settings/integrations` | `src/app/settings/integrations/page.tsx` | Client |
| `/pricing` | `src/app/pricing/page.tsx` | Client |
| `/contact` | `src/app/contact/page.tsx` | Client |
| `/templates`, `/templates/[slug]` | index client; slug is a server page with `generateStaticParams` | Mixed |
| `/tools`, `/tools/[slug]` | index client; slug is a server page | Mixed |
| `/blog` | `src/app/blog/page.tsx` | Client, inline articles, no `[slug]` route |
| `/brands` | `src/app/brands/page.tsx` | Client comparison page |
| `/privacy`, `/terms`, `/cookies`, `/retention` | legal/compliance pages | Server components except where noted in the client list |
| `/api/v1/**`, `/api/health`, `/api/metrics`, `/sitemap.xml` | route handlers | Server |

There is no `src/app/robots.ts` or `public/robots.txt`.

API handlers (method list is the exported functions):

| Path | Methods |
| --- | --- |
| `/api/health` | GET |
| `/api/metrics` | GET |
| `/api/auth/session` | GET |
| `/api/auth/dev-login` | POST |
| `/api/v1/projects/scrape` | POST |
| `/api/v1/onboarding/complete` | POST |
| `/api/v1/workspace/active` | GET, PATCH |
| `/api/v1/scripts/generate` | POST |
| `/api/v1/audio/synthesize` | POST |
| `/api/v1/videos` | GET, DELETE |
| `/api/v1/videos/render` | POST |
| `/api/v1/videos/render/status` | GET |
| `/api/v1/characters/lipsync` | POST |
| `/api/v1/social/accounts` | GET, POST, DELETE |
| `/api/v1/social/schedule` | GET, POST. No DELETE, despite the calendar calling DELETE. |
| `/api/v1/social/connect/[platform]` | GET |
| `/api/v1/social/callback/[platform]` | GET |
| `/api/v1/campaigns/auto-schedule` | POST |
| `/api/v1/campaigns/blitz` | POST |
| `/api/v1/campaigns/approve` | GET, POST |
| `/api/v1/campaigns/dispatch-due` | GET, POST |
| `/api/v1/campaigns/post-details` | GET |
| `/api/v1/campaigns/edit-post` | POST |
| `/api/v1/analytics` | GET (also writes) |
| `/api/v1/billing/plans` | GET |
| `/api/v1/billing/checkout` | POST |
| `/api/v1/billing/portal` | GET, POST |
| `/api/v1/billing/subscription` | GET |
| `/api/v1/webhooks/stripe` | POST |
| `/api/v1/webhooks/clerk` | POST |
| `/api/v1/webhooks/polar` | POST |
| `/api/v1/webhooks/paddle` | POST |
| `/api/v1/contact` | POST |
| `/api/v1/compliance/export` | GET |
| `/api/v1/compliance/erasure` | POST |
| `/api/v1/devops/rollback` | GET, POST |
| `/sitemap.xml` | GET |

No file contains `"use server"`. There are no Server Actions.

## `src/lib` modules

| Module | Role |
| --- | --- |
| `auth/getAuthContext.ts` | Clerk user to Prisma user, org, membership, subscription. Header fallback. |
| `auth/session.ts` | Separate HMAC cookie `autougc_session`. Used by dev login, not by `getAuthContext`. |
| `billing/stripe.ts` | Stripe client and hardcoded plan catalog. |
| `billing/credits.ts` | Ledger read, deduct, grant, monthly reset. In-memory fallback map. |
| `billing/paymentProvider.ts` | Selects Polar unless `PAYMENT_PROVIDER=paddle`. |
| `billing/polarProvider.ts`, `paddleProvider.ts` | Checkout, portal, webhook handling. |
| `billing/types.ts` | Shared billing types. |
| `ai/gemini.ts`, `hookEngine.ts`, `brandAnalyzer.ts`, `blitzEngine.ts`, `prompts.ts`, `schema.ts` | Gemini calls plus local fallbacks. |
| `scraper/extractor.ts`, `ssrfFilter.ts`, `colorExtractor.ts`, `screenshotService.ts` | Fetch and parse a URL. Screenshot via Microlink, then local disk. |
| `video/renderEngine.ts`, `videoWorker.ts`, `talkingAvatarService.ts` | Spawn Remotion CLI; avatar providers Hedra, Sync Labs, Replicate. |
| `remotion/lambdaConfig.ts` | AWS Lambda render settings. Unused unless env is complete. Not imported by the render route that was read. |
| `audio/ttsProvider.ts`, `voiceMatrix.ts`, `types.ts` | Timing math, not audio bytes. |
| `social/oauth.ts`, `crypto.ts`, `distributionEngine.ts` | OAuth, AES-256-GCM token storage, distribution helpers. |
| `campaigns/approvalTokens.ts` | HMAC approval links. |
| `email/approvalEmailDispatcher.ts` | Resend HTTP API when `RESEND_API_KEY` is set and `NODE_ENV=production`. |
| `security/csrf.ts`, `rateLimit.ts` | Origin check and in-memory sliding window. Used by some routes only. |
| `cache/cacheManager.ts` | In-process Map with TTL and tags. |
| `queue/jobQueue.ts` | In-process job map. |
| `storage/mediaStorage.ts` | S3/R2 `PutObject` or local `public/uploads`. |
| `compliance/retentionManager.ts` | Deletes old preview projects. No scheduler calls it from the app routes that were inventoried. |
| `observability/*` | Logger, tracer, custom Prometheus registry, custom Sentry and PostHog and Datadog clients. |
| `resilience/circuitBreaker.ts`, `retry.ts` | In-process breakers. |
| `devops/envConfig.ts`, `rollbackManager.ts` | Zod env schema (not wired as a boot guard) and in-memory release registry. |
| `backup/backupManager.ts` | Builds a checksummed manifest object. Does not call Neon or `pg_dump`. |
| `seo/templatesData.ts`, `schema.ts` | Six niche templates and JSON-LD builders. |
| `creators/registry.ts`, `templates/videoTemplates.ts` | Static creator and archetype data. |
| `intelligence/competitorRadarService.ts` | Competitor helper. `/radar` does not render it; it redirects to `/contact`. |

`@neon/config` and `@neon/env` are dependencies. No `src` file imports them.

## Component groups

| Directory | Used by |
| --- | --- |
| `components/layout` | `AppShell`, sidebar, header, navbar, footer, workspace switcher, credit badge |
| `components/studio` | Studio page: script editor, canvas player, voice, music, subtitles, template and creator pickers, schedule modal |
| `components/dashboard` | Calendar, approval queue, connected accounts, schedule modal, drop concierge, brand header |
| `components/onboarding` | Step you, step brand, header |
| `components/auth` | Split layout, form, marketing canvas, logo |
| `components/billing` | Upgrade paywall modal |
| `components/ui` | Button, Input, Card, Badge, Modal |
| `components/compliance` | Cookie banner and preference triggers |
| `components/home` | Brand extractor modal |
| `components/tools` | Tool interactive widgets |
| `components/observability` | Sentry error boundary, PostHog provider |

## Trust boundaries

```
Browser
  -> middleware (Clerk or public matcher or x-user-id)
    -> route handler
      -> getAuthContext (Clerk, else x-user-id)
        -> Prisma / Gemini / Stripe|Polar|Paddle / social APIs / Remotion spawn / disk
```

The boundary is not uniform. Public matchers and header fallbacks are documented in `AUTHENTICATION_AND_AUTHORIZATION.md` and `SECURITY_AUDIT.md`.

## Areas inspected versus sampled

Read in full or through the decision logic: schema, middleware, auth, session, CSRF, rate limit, crypto, SSRF filter, Stripe and Clerk webhooks, scrape, erasure, dispatch, analytics, render route through persistence, checkout, approval GET/POST start, approval tokens, publisher loop, TTS, render engine, OAuth, health, metrics, sitemap, layout, env schema, CI, deploy workflow, Dockerfile, Compose (services), Kubernetes deployment and secrets template, rollback script, package manifests.

Sampled by entry, fetch calls, and the sections that write data: large page components (`page.tsx`, `studio`, `dashboard`, `campaigns`), Polar and Paddle provider bodies beyond signature handling, Remotion composition internals, most test bodies, `plan/*.md`, and the older `docs/*.md` files.

Unknown without a running database: whether a live Neon or local Postgres already has this schema applied, and whether production env vars are set. No `.env` file was opened.
