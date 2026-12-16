# Environment and dependency reference

No secret values are recorded here. `.env` and `.env.local` were not opened. Defaults that are hard-coded in source are described as “in-source fallback” without repeating the secret strings, except where the fallback is already a public placeholder in a template (`CHANGE_ME`).

## Runtime

| Tool | Version | Where |
| --- | --- | --- |
| Package manager | npm, lockfileVersion 3 | `package-lock.json` |
| Node.js intended by CI | 20 | `.github/workflows/ci.yml` |
| Node.js on the investigation machine | v24.21.0 | `node -v` |
| npm on that machine | 11.19.0 | `npm -v` |
| Next.js | 16.4.3 | lockfile |
| React / React DOM | 19.3.0 | lockfile |
| TypeScript | 5.9.3 | lockfile |
| Prisma CLI and `@prisma/client` | 6.19.3 | lockfile. `package.json` range `^6.4.1` |
| Database | PostgreSQL via `DATABASE_URL`. Compose image `postgres:16-alpine`. Neon is the documented host, not a second ORM | schema and Compose |
| Auth | `@clerk/nextjs` 7.9.20 | lockfile |
| Validation | `zod` 4.6.7 | lockfile |
| UI | `tailwindcss` 4.3.3, `@tailwindcss/turbopack` 4, `framer-motion` 14.6.0, `lucide-react` 1.61.0, `clsx` 2.1.1, `tailwind-merge` 3.7.0 | lockfile |
| Video | `remotion` and `@remotion/bundler`, `player`, `renderer` 4.0.538 | lockfile |
| Payments | `stripe` 23.0.1, `@polar-sh/sdk` 1.0.2, `@paddle/paddle-node-sdk` 3.10.0 | Polar and Paddle patch versions were not re-read from the lockfile beyond `package.json` ranges |
| AI | `@google/genai` 2.31.0 | lockfile |
| HTTP scrape | `cheerio` 1.2.0 | range in package.json |
| Webhooks | `svix` 2.9.0 | lockfile |
| Object storage | `@aws-sdk/client-s3` 3.1162.0 | lockfile |
| Lint | `eslint` 9, `eslint-config-next` 16.4.3 | package.json |
| `@types/node` | `^20` | package.json. Not an exact lock pin in this note |
| `@neon/config`, `@neon/env` | ranges `^1.9.4` and `^1.6.5` | Declared. Not imported by `src` |

There is no `engines` field. CI and local Node can diverge.

## Scripts

| Script | Command |
| --- | --- |
| `dev` | `next dev` |
| `build` | `next build` |
| `start` | `next start` |
| `lint` | `eslint` |
| `typecheck` | `tsc --noEmit` |
| `test` | chained `tsx` scripts listed in `TESTING_AND_QUALITY_REPORT.md` |

No `prisma migrate` or `postinstall` script.

## Variable names

Values belong in a secret manager or an uncommitted env file. Presence below means the code or `.env.example` reads the name.

### Application

`NODE_ENV`, `APP_ENV`, `APP_VERSION`, `PORT`, `BASE_URL`, `NEXT_PUBLIC_APP_URL`, `LOG_LEVEL`, `STRUCTURED_LOGS`, `SKIP_ENV_VALIDATION` (set in CI and Dockerfile comments; not read by the env schema that was reviewed), `ENABLE_DEBUG_LOGS`, `CANARY_PERCENTAGE`, `NEXT_PUBLIC_APP_VERSION`.

### Database

`DATABASE_URL`, `DIRECT_URL`, `DATABASE_URL_UNPOOLED` (example file only), `REDIS_URL` (Compose and Kubernetes template; no `src` client found).

### Clerk

`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`, `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL`.

### Crypto and internal tokens

`SESSION_SECRET`, `AUTH_SECRET`, `ENCRYPTION_SECRET`, `APPROVAL_SECRET`, `CRON_SECRET`, `DEVOPS_ROLLBACK_API_KEY`.

Each of these has an in-source fallback. Production must set them and the code should stop accepting the fallback. See the security audit.

### AI and avatars

`GEMINI_API_KEY`, `HEDRA_API_KEY`, `SYNCLABS_API_KEY`, `REPLICATE_API_TOKEN`.

### Remotion on AWS

`REMOTION_AWS_ACCESS_KEY_ID`, `REMOTION_AWS_SECRET_ACCESS_KEY`, `REMOTION_AWS_REGION`, `REMOTION_FUNCTION_NAME`, `REMOTION_SERVE_URL`.

### Stripe

`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_STARTER_PRICE_ID`, `STRIPE_GROWTH_PRICE_ID`, `STRIPE_SCALE_PRICE_ID`.

The client is constructed even when the secret is missing, using an in-source test key.

### Polar and Paddle

`PAYMENT_PROVIDER` (`polar`, `paddle`, or `stripe` in the Zod enum; the selector only special-cases `paddle` and otherwise returns Polar).

`POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`, `POLAR_ENVIRONMENT`, `POLAR_PRODUCT_STARTER_ID`, `POLAR_PRODUCT_GROWTH_ID`, `POLAR_PRODUCT_SCALE_ID`.

`PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_ENVIRONMENT`, `PADDLE_PRODUCT_STARTER_ID`, `PADDLE_PRODUCT_GROWTH_ID`, `PADDLE_PRODUCT_SCALE_ID`, `PADDLE_PRICE_STARTER_ID`, `PADDLE_PRICE_GROWTH_ID`, `PADDLE_PRICE_SCALE_ID`.

### Social and email

`TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `RESEND_API_KEY`.

### Storage

`R2_BUCKET`, `AWS_S3_BUCKET`, `R2_ACCOUNT_ID`, `R2_ENDPOINT`, `R2_ACCESS_KEY_ID`, `AWS_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `AWS_SECRET_ACCESS_KEY`, `NEXT_PUBLIC_CDN_URL`, `R2_PUBLIC_URL`.

### Observability

`SENTRY_DSN`, `NEXT_PUBLIC_SENTRY_DSN`, `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`, `POSTHOG_API_KEY`, `POSTHOG_PROJECT_API_KEY`, `POSTHOG_HOST`, `DATADOG_API_KEY`, `DATADOG_SITE`, `DD_API_KEY`, `DD_SITE`.

## External services

| Service | Required for a real customer path? |
| --- | --- |
| PostgreSQL | Yes |
| Clerk | Yes, once header bypasses are removed |
| Polar or Paddle | Yes for paid plans, after one provider is chosen |
| Stripe | Only if it remains the billing writer. Today it is a second writer |
| Gemini | No. Fallbacks exist. Yes if generated scripts must be model output |
| TikTok, Instagram, Google | Yes for live posting. Mock success exists and is not a substitute |
| Resend | Only for approval email |
| Microlink | Only for screenshots |
| Hedra, Sync Labs, Replicate | Only for lipsync routes |
| S3 or R2 | Not on the current render path. Needed once files leave local disk |
| Sentry, PostHog, Datadog, Grafana | Optional. Custom clients no-op or skip without keys |
| Redis | Not used by application code |
| Remotion Lambda | Not used by the render route |

## Configuration files

| File | Role |
| --- | --- |
| `next.config.ts` | Headers, Turbopack CSS, `cacheComponents`, `partialPrefetching` |
| `tsconfig.json` | `strict`, `noUncheckedIndexedAccess`, `@/*` to `src/*` |
| `eslint.config.mjs` | `eslint-config-next` core web vitals and TypeScript |
| `prisma/schema.prisma` | Schema |
| `.env.example` | Name template |
| `Dockerfile`, `docker-compose.yml`, `k8s/*`, `prometheus.yml` | Deploy and metrics scrape |
| `.github/workflows/ci.yml`, `deploy.yml` | CI and the deploy sketch |

## Local setup that matches the code

1. Install Node 20 to match CI, or accept that local Node 24 is unverified for the Docker image.
2. `npm ci`.
3. Copy `.env.example` to an uncommitted env file. Set `DATABASE_URL`, `DIRECT_URL`, and Clerk keys. Leave payment keys empty until the fail-open branches are removed.
4. Generate the client: `npx prisma generate`.
5. Apply the schema only to a disposable database. There is no migration history.
6. `npx tsc --noEmit` passes on this tree. `npx eslint .` does not.

Do not point `DATABASE_URL` at a shared production database while GET handlers still insert demo rows.
