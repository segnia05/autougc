# Feature dependency map

Each feature lists the UI entry, server modules, tables, and external systems. “Consumers” means other features that read its data.

## Marketing site

- Begins: `src/app/page.tsx` (client). Also `/pricing`, `/brands`, `/blog`, `/contact`, legal pages.
- Modules: `Navbar`, `Footer`, `BrandExtractorModal`, `UpgradePaywallModal`.
- Server: `GET /api/v1/billing/plans`. Homepage scrape modal calls `POST /api/v1/projects/scrape`.
- Tables: scrape may insert `projects` and `scraped_assets` when `organizationId` is sent.
- External: none for the static page. Scrape calls the target site, Gemini via `brandAnalyzer`, and Microlink.
- Consumers: onboarding and studio receive scraped brand fields through client state and query strings, not through a shared store.
- Errors: scrape returns 422 with `SCRAPE_FAILED`. Plans fetch failure is a client concern. Exact empty state was not click-tested.

## Authentication

- Begins: `/sign-in`, `/sign-up`, middleware.
- Modules: `getAuthContext`, Clerk webhook, `session.ts`, `dev-login`.
- Tables: `users`, `organizations`, `organization_members`, `subscriptions`.
- External: Clerk, Svix for webhook verification when configured.
- Consumers: every product handler that calls `getAuthContext`.
- Errors: webhook DB failures are logged and still return 200. `getAuthContext` DB failures return a fake owner context.

## Onboarding

- Begins: `/onboarding` after middleware.
- UI: `StepYou`, `StepBrand`, `OnboardingHeader`.
- Server: `POST /api/v1/projects/scrape`, `POST /api/v1/onboarding/complete`.
- Tables: user, organization, membership, subscription, project.
- External: target URL, Gemini, Microlink.
- Consumers: dashboard, studio, brand page, and calendar read the latest project via `/api/v1/workspace/active`.
- Errors: missing `brandName` or `url` returns 400. Prisma failures are not fully audited line by line past the upsert. The route sets the onboarded cookie in the remainder of the file (the first 70 lines confirm the unauthenticated fallback user).

## Workspace and brand profile

- Begins: `/brand`, sidebar `WorkspaceSelector`, `GET/PATCH /api/v1/workspace/active`.
- Tables: `organizations`, `projects`.
- Consumers: studio, dashboard, analytics, contact all call this GET on load.
- Errors: unauthenticated fallback to the newest organization.

## Script generation

- Begins: studio `POST /api/v1/scripts/generate`. Also tools pages through `ToolInteractive` (client). Whether the tool page calls this route or generates locally was not fully traced past the component import.
- Modules: `gemini.ts`, `hookEngine.ts`, `prompts.ts`, `ai/schema.ts`, `videoTemplates` brand-mention enforcer.
- Tables: generate route persistence was not confirmed in the portion read. Studio can hold scripts in client state until render.
- External: Google Gemini models `gemini-3.8-flash` then `gemini-3.5-flash` when a key exists. Those model ids are in source. Whether the API accepts them was not called.
- Consumers: render, captions, scheduler.
- Errors: Zod and CSRF on the route. Gemini failures fall through to local scripts inside `gemini.ts` (the catch starts at the line that was read).

## Studio and render

- Begins: `/studio`.
- UI: `ScriptEditor`, `CanvasPlayer`, `VoiceSelector`, `MusicPicker`, `SubtitleStyler`, `VideoTemplatePicker`, `CreatorVisualPicker`, `ScheduleModal`.
- Server: `POST /api/v1/videos/render`, `GET /api/v1/videos/render/status`, `POST /api/v1/audio/synthesize`, `POST /api/v1/characters/lipsync`, `GET /api/v1/billing/subscription`.
- Modules: `credits.deductCredit`, `jobQueue`, `videoWorker`, `renderEngine`, `ttsProvider`, `talkingAvatarService`, Remotion composition.
- Tables: `subscriptions`, `credit_transactions`, `projects`, `scripts`, `videos`. Async success path returns before the Prisma insert in the sync branch. The worker file also inserts a video.
- External: optional Hedra, Sync Labs, Replicate, Remotion Lambda env, local ffmpeg/Remotion CLI, disk.
- Consumers: campaigns, calendar, analytics, approval.
- Errors: 401 without auth context, 402 on insufficient credits, 403 CSRF, 429 rate limit, 202 with `jobId` when async. Worker loss is invisible to the client after a process restart.

## Video vault

- Begins: `GET/DELETE /api/v1/videos`, campaigns page.
- Tables: `videos`, `scripts`, `projects`, `scheduled_posts` (delete removes posts first).
- Behavior: empty vault triggers creation of sample videos in the GET handler (seen in the Prisma calls around the seed block).
- Consumers: studio deep-link `?id=`, calendar, analytics.

## Social accounts

- Begins: `ConnectedAccountsSection`, `/settings/integrations`, `GET /api/v1/social/connect/[platform]`.
- Modules: `oauth.ts`, `crypto.ts`.
- Tables: `social_accounts`. Plan account caps are read in the POST handler (`subscription` and `count`).
- External: TikTok, Instagram, Google OAuth. Mock tokens when all three client ids are unset.
- Consumers: scheduler, publisher, analytics.
- Errors: OAuth token exchange throws the provider body on non-OK. Callback persistence uses `upsert` (grep). Full callback file was not line-reviewed.

## Scheduling and campaigns

- Begins: dashboard calendar, `SchedulePostModal`, `POST /api/v1/social/schedule`, `POST /api/v1/campaigns/auto-schedule`, `POST /api/v1/campaigns/blitz`.
- Modules: `distributionEngine`, `blitzEngine`, `approvalEmailDispatcher`, `approvalTokens`.
- Tables: `campaigns`, `scheduled_posts`, `videos`, `scripts`, `social_accounts`, `approval_tokens`.
- External: Resend when dispatching approval email in production with a key.
- Consumers: publisher, analytics, approval queue.
- Errors: schedule GET seeds posts when none exist. Calendar DELETE calls a method the route does not export.

## Pre-publish approval

- Begins: email link `GET /api/v1/campaigns/approve?token=`, and dashboard `POST` with `action`.
- Modules: `approvalTokens.ts`.
- Tables: `approval_tokens`, `scheduled_posts`. POST can also create a social account and a post.
- External: none on the POST path.
- Consumers: publisher does not read approval status.
- Errors: bad token returns HTML. POST has no org check. `mark_published` writes fixed view counts (1420 / 118 / 24 / 9).

## Dispatch

- Begins: `GET or POST /api/v1/campaigns/dispatch-due`. No cron file in the repo.
- Modules: `workers/socialPublisher.ts`, `approvalEmailDispatcher.ts`.
- Tables: all due `scheduled_posts` across organizations, plus videos and credits.
- External: TikTok, Instagram, YouTube, or mock. JIT path writes a public sample MP4 URL when the video is not rendered.
- Consumers: analytics treats resulting `published` rows as performance.
- Errors: decrypt failures abort the loop via the outer catch. Claimed rows can remain `processing`.

## Analytics

- Begins: `/analytics` then `GET /api/v1/analytics`.
- Tables: reads and writes `social_accounts` and `scheduled_posts`.
- External: none. Numbers are database columns, including seeded constants.
- Consumers: none downstream in code. The page is the consumer.
- Errors: empty state is replaced with fabricated posts instead of zeros, once any video or pending post exists. If nothing exists, the earlier branch returns zeros only when no org id can be resolved.

## Billing

- Begins: `/pricing`, paywall modal, `GET /api/v1/billing/plans`, `POST /api/v1/billing/checkout`, portal routes, webhooks.
- Modules: `paymentProvider`, `polarProvider`, `paddleProvider`, `stripe.ts`, `credits.ts`.
- Tables: `subscriptions`, `credit_transactions`, `idempotency_keys` (Stripe).
- External: Polar, Paddle, Stripe.
- Consumers: render, social account caps, watermark flag (`planTier === "free"`), sidebar badge (the badge numbers on `AppSidebar` are default props, not the ledger).
- Errors: unconfigured provider returns 400 and the missing variable names. Mock key prefixes upgrade the database without payment.

## Contact

- Begins: `/contact` and sidebar link. `POST /api/v1/contact`.
- Persistence: route file exists. A dedicated contact table does not exist in the schema. Delivery target was not fully read. Treat storage as unverified beyond the handler existing.

## Compliance

- Export and erasure routes. Cookie banner components. `retentionManager` can delete old projects and assets. No HTTP route was found that schedules retention.
- Tables: erasure updates users, social tokens, and pending posts. Export reads the tenant graph.
- External: none required.

## Competitor radar

- Library: `competitorRadarService.ts`.
- Page: `/radar` redirects to `/contact`.
- The feature is not wired to a screen.

## DevOps and health

- `GET /api/health`, `GET /api/metrics`, `rollback` route, `backupManager`, Compose Prometheus.
- No dependency from product features except middleware recording metrics.

## Dependency direction

```
Clerk webhook / getAuthContext
        -> Organization + Subscription
                -> Project -> Script -> Video
                        -> ScheduledPost -> SocialAccount
                                -> publisher
Subscription.creditsRemaining <- render, publisher JIT, webhooks, mock checkout
```

Breaking `getAuthContext` or the `Subscription` row breaks render, billing, and export together.
