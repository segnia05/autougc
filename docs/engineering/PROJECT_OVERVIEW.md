# Project overview

Investigation date: 4 December 2026. This document describes the repository as implemented. Older files under `docs/` (`ARCHITECTURE.md`, `requirements.md`, `design.md`, plan notes, and conversation transcripts) were not treated as the source of truth.

## What the software is

AutoUGC (`package.json` name `autougc`, version `0.1.0`) is a multi-tenant Next.js application for turning a brand URL into short-form UGC-style video ads, storing them per organization, and scheduling them to TikTok, Instagram, and YouTube.

The intended product loop is:

1. A founder signs in with Clerk and completes onboarding by scraping a website.
2. The app stores a workspace (`Organization`), a `Project`, scraped assets, and a free `Subscription`.
3. Studio generates hook/body/CTA scripts, previews a Remotion composition, and spends a credit to render a video.
4. Campaign and calendar screens schedule posts, optionally require approval, and a dispatcher marks them published.
5. Billing is supposed to sell Starter, Growth, and Scale plans through Polar (default) or Paddle, with a parallel Stripe webhook path still in the code.

## What is actually running in this tree

Several of those steps are only partly real:

- Authentication is Clerk, but many product APIs are public in middleware and accept a caller-supplied `x-user-id`.
- Script generation calls Google Gemini when `GEMINI_API_KEY` is set, and otherwise falls back to local templates.
- Voice synthesis builds word timestamps in process. It does not call a speech provider. `audioUrl` is returned empty (`src/lib/audio/ttsProvider.ts`).
- The render queue is an in-memory `Map` (`src/lib/queue/jobQueue.ts`). It is not BullMQ, Redis, or a durable worker, even though `docker-compose.yml` starts Redis and comments refer to a queue.
- Social publishing calls TikTok, Instagram, and YouTube only when platform credentials exist and the stored token decrypts. Otherwise it returns a mock success URL. Seeded tokens in analytics and approval routes are plaintext, so decrypt throws before the mock branch.
- Analytics, video, and schedule GET handlers create fake accounts, posts, and view counts when a workspace has no real data.
- There are no Prisma migration files. The schema in `prisma/schema.prisma` is the only database contract.

## Architecture in one paragraph

The app is a single Next.js 16 App Router process. Browser pages are mostly client components that `fetch` `/api/v1/*` route handlers. Those handlers use Prisma against PostgreSQL (Neon in `.env.example`, Postgres 16 in Compose). Clerk is the identity provider. Business modules live under `src/lib`. There are no Server Actions. There is no separate backend service.

## Main technologies

Exact versions are in `ENVIRONMENT_AND_DEPENDENCY_REFERENCE.md`. The core stack is Next.js 16.4.3, React 19.3.0, TypeScript 5.9.3, Prisma 6.19.3, PostgreSQL, Clerk 7.9.20, Tailwind CSS 4.3.3, Zod 4.6.7, Remotion 4.0.538, and the Stripe, Polar, and Paddle SDKs. Package manager is npm (`package-lock.json` lockfileVersion 3). CI targets Node.js 20. The machine used for this investigation ran Node.js v24.21.0 and npm 11.19.0. `package.json` does not pin an `engines` field.

## Core capabilities that exist in code

| Capability | Where it lives | Runtime reality |
| --- | --- | --- |
| Marketing site, pricing, legal, templates, tools | `src/app/page.tsx`, `pricing`, `templates`, `tools`, `privacy`, `terms`, `cookies`, `blog`, `brands` | UI exists. Homepage, pricing, blog, brands, and the template index are client-rendered. |
| Sign-in / sign-up | Clerk components under `src/app/sign-in`, `sign-up`, `sso-callback` | Real Clerk UI. A separate HMAC cookie session (`autougc_session`) and a dev login route also exist and are not the path the product UI uses. |
| Onboarding scrape | `POST /api/v1/projects/scrape`, `POST /api/v1/onboarding/complete` | Scrape is unauthenticated. Completion upserts a user and org, including a shared fallback user id when no session exists. |
| Studio and render | `src/app/studio/page.tsx`, `POST /api/v1/videos/render` | Credit deduction is real when the database is reachable. The async job dies with the Node process. |
| Campaign calendar and approval | `src/app/dashboard`, `campaigns`, `src/lib/campaigns/approvalTokens.ts` | Approval links are HMAC tokens. Dashboard approval POSTs do not check the caller’s organization. |
| Billing | Polar/Paddle providers plus Stripe webhook | Three ledgers can change the same `Subscription` row. Prices and credit counts disagree across files. |
| Compliance export / erasure | `src/app/api/v1/compliance/*` | Export and anonymize run after `getAuthContext`, which trusts `x-user-id`. Erasure does not delete projects, videos, or Clerk users. |
| Observability | `src/lib/observability/*` | Custom in-process counters and a hand-rolled Sentry envelope client. Not the official Sentry SDK. |

## Repository layout

Application source is under `src/`. Database schema is `prisma/schema.prisma`. Tests are plain `tsx` scripts in `tests/`, not a test runner. Deployment files are `Dockerfile`, `docker-compose.yml`, `k8s/`, and `.github/workflows/`. Product skills and standards live in `.agents/` and are not part of the runtime.

## How to read the rest of this directory

| Document | Question it answers |
| --- | --- |
| `COMPLETE_CODEBASE_MAP.md` | Where each module lives |
| `SYSTEM_ARCHITECTURE.md` | How the process is shaped and which decisions are real |
| `NEXTJS_ARCHITECTURE.md` | Routes, rendering, caching, APIs |
| `DATABASE_ARCHITECTURE.md` | Tables, relations, integrity gaps |
| `AUTHENTICATION_AND_AUTHORIZATION.md` | Sessions, roles, and the current bypasses |
| `FEATURE_DEPENDENCY_MAP.md` | Feature to module to table |
| `CRITICAL_USER_FLOWS.md` | End-to-end sequences |
| `API_AND_INTEGRATION_REFERENCE.md` | HTTP contracts and external services |
| `SECURITY_AUDIT.md` | Findings with evidence |
| `SEO_AND_PSEO_AUDIT.md` | Indexation and template pages |
| `UI_UX_AUDIT.md` | Screens, states, accessibility |
| `PERFORMANCE_AND_SCALABILITY.md` | Bottlenecks |
| `TESTING_AND_QUALITY_REPORT.md` | What was executed |
| `PRODUCTION_READINESS_REPORT.md` | Deploy, monitor, recover |
| `KNOWN_BUGS_AND_TECHNICAL_DEBT.md` | Defects and unfinished behavior |
| `ENVIRONMENT_AND_DEPENDENCY_REFERENCE.md` | Versions and variable names |
| `ENGINEERING_RECOMMENDATIONS.md` | Priority order for the next phase |
