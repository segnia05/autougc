# Implementation status

Audit date: 5 December 2026.  
Sources of truth for the target product:

- `docs/01-product-specification-and-implementation-plan.md`
- `docs/02-production-design-and-engineering-readiness.md`

This file describes the repository as it exists after inspection. It is not a claim that the target product is built.

## 1. Existing architecture

| Layer | What is in the repo |
| --- | --- |
| App | Next.js 16.4.3 App Router, React 19.3.0, TypeScript 5.9.3. One web process. |
| UI | Mostly client pages. Shared tokens in `src/app/globals.css`. Plus Jakarta Sans is the only loaded font. Marketing chrome is `Navbar` and `Footer`. Workspace chrome is `AppShell`. |
| Auth | Clerk. `src/middleware.ts` protects app routes. `src/lib/auth/getAuthContext.ts` resolves the Clerk user into a Prisma user, organization, membership, and subscription. Request headers are not treated as identity. |
| Data | PostgreSQL via Prisma 6.19.3. Schema: `prisma/schema.prisma`. One initial migration: `prisma/migrations/20261204170000_init`. It has not been verified as applied to a live database. |
| API | Route handlers under `src/app/api/v1`. No Server Actions. |
| Video | Remotion composition `UgcAdComposition`. Render jobs are rows in `render_jobs`, claimed inside the web process by `src/lib/video/renderQueue.ts`. Output goes through `src/lib/storage/mediaStorage.ts` (S3/R2 when configured). |
| AI | Google Gemini for scripts and brand analysis, with a local template fallback. |
| Voice | `src/lib/audio/ttsProvider.ts` returns word timings and an empty audio URL. It does not call a speech provider. |
| Billing | Polar is the only checkout provider. Stripe and Paddle webhook routes return HTTP 410. Credits live on `Subscription` plus `CreditTransaction`. |
| Social | OAuth helpers and a publisher worker exist. Live publish requires platform credentials and a decryptable token. Dispatch requires `CRON_SECRET`. |
| Tests | `tsx` scripts in `tests/`, chained by `npm test`. Not a browser or database-backed suite. |

There is no separate render worker process, no Redis client, and no reaction-video catalog.

## 2. Existing working functionality

These flows exist in code and match parts of the specification. They are not all live-provider verified.

| Area | Where | Status |
| --- | --- | --- |
| Clerk sign-in and sign-up | `src/app/sign-in`, `src/app/sign-up` | Implemented. Live Clerk dashboard settings were not rechecked in this audit. |
| Workspace provisioning | `getAuthContext` | Creates the signed-in user's own organization and free subscription. Does not join someone else's organization. |
| Public marketing pages | `/`, `/templates`, `/tools`, `/pricing`, `/blog`, `/contact`, legal pages | Pages exist. Homepage and `/templates` are server-rendered. |
| URL scrape | `POST /api/v1/projects/scrape` | Fetches a public URL, extracts brand fields. Redirects are not followed. DNS resolution is not rechecked. |
| Onboarding save | `POST /api/v1/onboarding/complete` | Requires a Clerk session and writes a project on that organization. |
| Script generation | `POST /api/v1/scripts/generate`, `src/lib/ai/gemini.ts` | Calls Gemini when `GEMINI_API_KEY` is set, otherwise returns template scripts. The API does not yet label the source for the UI. |
| Credit deduction | `src/lib/billing/credits.ts` | Conditional decrement. A repeated render reference does not deduct twice. A failed render job calls `grantCredits` once in the worker catch path. |
| Render job persistence | `render_jobs`, `src/lib/video/renderQueue.ts` | Job row is saved before HTTP 202. The same Node process claims and renders it. |
| Campaign listing | `GET /api/v1/videos` | Lists the workspace's videos. Does not invent sample rows. |
| Schedule and approval | social schedule routes, approval tokens, `workers/socialPublisher.ts` | Creates real posts. Publisher skips unapproved posts. Missing credentials fail the post instead of faking a publish. |
| Analytics | `GET /api/v1/analytics` | Aggregates stored post metrics only. Empty workspaces stay empty. It does not pull live platform insights. |
| Polar checkout and webhook | `src/lib/billing/polarProvider.ts` | Checkout session and signed webhook path exist. A return URL does not grant access by itself. |
| Data export and erasure | compliance routes | Owner/admin export. Owner erasure with email match. Not a full storage-object deletion. |
| Robots and sitemap | `src/app/robots.ts`, `src/app/sitemap.xml/route.ts` | Private app routes are disallowed. |

## 3. Incomplete functionality

| Feature | Gap |
| --- | --- |
| Rendering | Runs inside the web process. No lease, heartbeat, separate worker, or media validation with FFprobe. Progress numbers are coarse. |
| Object storage | Upload helper exists. Library prefixes, signed preview URLs, and private originals do not. |
| Credits | Balance column plus ledger. Not a reserve, then commit, then release state machine. Refund is a second grant, not a unique release of a reservation. |
| Voice | Timings only. Studio can still look like a voice was chosen. |
| Script fallback | Template scripts are not labeled as templates in the response contract. |
| SSRF | Hostname filter and no redirect follow. DNS rebinding and IPv6 private ranges are not fully covered. |
| Social analytics | No sync job. Display uses numbers already stored on `scheduled_posts`. |
| YouTube upload | Returns an explicit failure. It does not upload. |
| Roles | Owner, admin, editor, and viewer exist. Only some routes check them. There is no approver role and no platform-admin role. |
| Homepage | Explains URL-to-ad. It does not yet present a reaction library, because that catalog does not exist. |
| Pricing page | Shows subscription plans. It does not separate a one-time library purchase from monthly credits. |

## 4. Missing functionality

These are required by the specification and are not in the schema or routes.

- Reaction asset tables now exist in the schema and in an unapplied migration. There is still no admin ingestion, no poster or preview rendition, and no file in storage.
- Public preview versus private original media. The public API omits storage keys and returns `previewUrl: null`.
- Admin ingestion, thumbnails, preview renditions, and publish/unpublish.
- Library entitlement distinct from `Subscription`.
- One-time Polar product for library access, with refund and chargeback handling.
- Favorites and collections.
- Versioned Studio project (`reaction` and `advertisement`) with text layers, timeline, autosave, and undo.
- Shared Remotion composition for preview and export of those projects.
- Real text-to-speech provider boundary.
- Credit reservation ledger (`reserve`, `commit`, `release`) with a unique idempotency constraint.
- Platform admin area.
- Analytics snapshots from platform APIs.
- Durable queue outside the web process.

## 5. Bugs and architectural problems

- `render_jobs` are claimed by the web server. A restart can leave a job in `rendering` with no heartbeat to recover it.
- Credit refund uses `grantCredits` without a unique key for `render_failed_refund`, so a retried failure path could grant twice if the catch runs again after a partial write. The current worker updates status before the grant, which reduces but does not constrain this.
- Homepage plan copy still uses a local `CANONICAL_PLANS` list. Scale is 150 credits there. `planCatalog.ts` uses 180 for Scale. The specification says not to invent prices. These two sources disagree.
- `Campaign` in Prisma is an autopilot schedule container, not the specification's campaign library of exports.
- TTS and the Studio voice picker can be confused with spoken audio.
- CI deploy workflow still echoes Kubernetes steps. The Dockerfile expects `output: "standalone"`, which `next.config.ts` does not set.
- Next.js 16.4.3 prints a security-upgrade notice and exits `next dev` until the command is retried.

## 6. Security concerns

Closed in the current tree, and still worth regression tests:

- Clerk-only identity. No `x-user-id` impersonation.
- Webhooks fail closed when the signature or secret is missing.
- Product APIs require a session except public scrape, plans, contact, health, metrics token, cron dispatch, and GET approval links.
- Dispatch requires `CRON_SECRET`.

Still open relative to the specification:

- URL fetch does not resolve DNS and re-check every address.
- Original media protection cannot be tested because originals do not exist yet.
- No platform-admin authorization model.
- Approval links depend on `APPROVAL_SECRET` at call time. Good. Replay protection depends on the token row existing.
- Rate limits are in-process.
- Social token encryption uses `ENCRYPTION_SECRET`. Good. Export route omits token columns. Confirmed earlier in `compliance/export`.

## 7. Required database changes

Do not apply these to production in this audit. They are the Milestone 1 and 2 additions:

- `reaction_assets` with storage keys for poster, preview, and original. No binary in Postgres.
- `asset_categories`, `asset_tags`, and the join tables needed to filter without scanning JSON.
- `asset_licenses` with source type, commercial-use flag, expiry, and evidence key.
- `asset_processing_jobs`.
- `library_entitlements` scoped to a workspace, with provider payment id, status, and scope. Unique on the provider payment reference.
- Later: `video_projects` and versioned elements, separate from rendered `videos`.
- Later: credit entries gain a type (`reserve`, `commit`, `release`) and a unique idempotency key.

The existing `videos` table should remain user-owned output. It must not become the shared catalog.

## 8. Required provider integrations

| Provider | Role | Current state |
| --- | --- | --- |
| Clerk | Identity | Integrated. |
| PostgreSQL | System of record | Schema and client exist. Migration apply is unverified. |
| Cloudflare R2 or S3 | Originals, previews, posters, exports, audio | Upload helper only. |
| Polar | One-time library purchase and monthly plans | Monthly checkout path exists. No library product. |
| Gemini | Script and brand suggestions | Optional. Fallback is unlabeled. |
| TTS vendor | Spoken audio | Not integrated. |
| TikTok, Instagram, YouTube | OAuth and publish | Boundaries exist. YouTube does not upload. Live calls not verified. |
| FFmpeg / FFprobe | Ingest and output checks | Not wired into catalog ingest. |
| Durable queue | Render and ingest workers | Not present. In-process claim only. |

Prices and credit amounts must come from one configuration source. They must not be invented in a new homepage constant.

## 9. Recommended implementation order

Follow the specification milestones. Do not build Studio overlays before a clip can be stored and entitled.

1. Milestone 0, this audit. No feature rewrite.
2. Milestone 1, catalog schema, storage keys, admin ingest boundary, paginated public metadata API, empty-state UI.
3. Milestone 2, one-time Polar product, verified webhook, entitlement row, signed URLs.
4. Milestone 3, reaction project and text overlay Studio, same composition for preview and render.
5. Milestone 4, move rendering off the web process, reserve/commit/release credits, verify the MP4.
6. Milestone 5, label AI versus template, tighten SSRF, add a real TTS boundary.
7. Milestone 6, one plan catalog, campaigns as exports, permissions, export and deletion of files.
8. Milestone 7, OAuth, schedule, approval, publisher, real metrics sync.
9. Milestone 8, security, load, backups, and launch checks.

## 10. Phase acceptance criteria

### Milestone 0

- Both specification documents have been read.
- Inventory matches the code, not older comments.
- No catalog schema was added during the audit.

Status: met by this file and `IMPLEMENTATION_PROGRESS.md`.

### Milestone 1

- A paginated catalog query does not load file bytes.
- An asset cannot be public without a license record that allows it.
- Ingest failure does not publish the asset.
- Admin routes reject non-admins.
- Tests cover pagination and the unpublished default.

### Milestone 2

- Checkout return URL does not grant access.
- A verified Polar event grants one entitlement.
- A replay does not grant a second entitlement.
- A workspace without entitlement cannot receive an original URL.

### Milestone 3

- Opening a clip creates a `reaction` project for that workspace only.
- Text layers save and reload.
- Preview and Remotion read the same project schema.

### Milestone 4

- Render work is not executed inside the HTTP handler.
- A failed job releases the reserved credit once.
- The MP4 is in object storage before the user is told it is ready.

### Later milestones

Use sections 20.3 through 20.5 of the product specification. Do not mark them passed until those checks are executed.
