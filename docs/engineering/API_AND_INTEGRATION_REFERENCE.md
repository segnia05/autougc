# API and integration reference

Base path is the Next.js origin. Authenticated product calls are same-origin `fetch` from client components. There is no public API key product and no OpenAPI file.

Envelope is not consistent. Callers must read each handler. Dates are ISO strings when JSON-serialized by `NextResponse.json`.

## Route catalog

Auth column: “public matcher” means middleware does not call `auth.protect()`. The handler may still look at headers.

| Method and path | Auth in middleware | Validation | Side effects |
| --- | --- | --- | --- |
| GET `/api/health` | Public | `probe` query | `SELECT 1` unless liveness |
| GET `/api/metrics` | Public | None | Reads in-memory counters |
| GET `/api/auth/session` | Public | Not reviewed line by line | Session helper |
| POST `/api/auth/dev-login` | Public | JSON optional | Sets `autougc_session` unless `NODE_ENV=production` |
| POST `/api/v1/projects/scrape` | Public | Zod URL | Fetch URL, optional DB insert |
| POST `/api/v1/onboarding/complete` | Public | Manual `brandName` and `url` | Upsert user, org, project |
| GET/PATCH `/api/v1/workspace/active` | Public | PATCH body not fully reviewed | Read or update latest project |
| POST `/api/v1/scripts/generate` | Public | Zod plus CSRF plus rate limit | Gemini or fallback |
| POST `/api/v1/audio/synthesize` | Public | Not fully reviewed | Returns timestamps, empty audio URL |
| GET/DELETE `/api/v1/videos` | Public | Query id | GET may insert samples. DELETE removes posts then video for the resolved org |
| POST `/api/v1/videos/render` | Public matcher, handler requires auth context | Zod, CSRF, rate limit | Deducts credit, enqueues memory job or renders |
| GET `/api/v1/videos/render/status` | Public | `jobId` | Reads memory queue |
| POST `/api/v1/characters/lipsync` | Public matcher, handler requires auth context | CSRF, rate limit | Calls avatar providers when keys exist |
| GET/POST/DELETE `/api/v1/social/accounts` | Public | Handler uses auth context | GET may insert accounts. POST enforces a count against the plan in the code path that was grepped |
| GET/POST `/api/v1/social/schedule` | Public | Handler uses auth context | GET may insert posts. POST creates post and possibly video |
| GET `/api/v1/social/connect/[platform]` | Public matcher | Platform param | Redirect to provider |
| GET `/api/v1/social/callback/[platform]` | Public matcher | OAuth `code` and `state` | Upserts account |
| POST `/api/v1/campaigns/auto-schedule` | Public | Auth context | Creates campaign and posts |
| POST `/api/v1/campaigns/blitz` | Public | CSRF, rate limit | Blitz engine |
| GET `/api/v1/campaigns/approve` | Public | `token` query | Consumes HMAC, returns HTML |
| POST `/api/v1/campaigns/approve` | Public | JSON `scheduledPostId`, `action` | Updates or creates any post by id |
| GET/POST `/api/v1/campaigns/dispatch-due` | Public | Cron header in production only | Publishes due posts globally |
| GET `/api/v1/campaigns/post-details` | Public | `id` | Reads a post if auth context exists. Full authorization filter not confirmed |
| POST `/api/v1/campaigns/edit-post` | Public | Auth context | Updates post, video, script |
| GET `/api/v1/analytics` | Public | None | Reads and writes metrics |
| GET `/api/v1/billing/plans` | Public | None | Polar/Paddle catalog or empty when unconfigured |
| POST `/api/v1/billing/checkout` | Clerk unless `x-user-id` | Zod tier | Checkout URL or mock upgrade |
| GET/POST `/api/v1/billing/portal` | Clerk unless `x-user-id` | Auth context | Provider portal |
| GET `/api/v1/billing/subscription` | Clerk unless `x-user-id` | Auth context | Subscription row |
| POST `/api/v1/webhooks/stripe` | Public | Signature only if header and secret both set | Credits and subscription upsert |
| POST `/api/v1/webhooks/clerk` | Public | Svix only if secret and all headers set | User and org sync |
| POST `/api/v1/webhooks/polar` | Public | Svix unless secret empty or mock prefix | Subscription refresh |
| POST `/api/v1/webhooks/paddle` | Public | HMAC unless secret empty or mock prefix | Subscription update |
| POST `/api/v1/contact` | Public | Not fully reviewed | Contact handler |
| GET `/api/v1/compliance/export` | Clerk unless `x-user-id` | Auth context | Dumps tenant rows |
| POST `/api/v1/compliance/erasure` | Clerk unless `x-user-id` | Zod email and literal true | Anonymizes user, zeros tokens |
| GET/POST `/api/v1/devops/rollback` | Clerk unless `x-user-id`, then in-handler bearer | JSON `action` | In-memory release list |
| GET `/sitemap.xml` | Not under `/api`; middleware matcher includes it unless skipped as xml. The matcher skips many extensions but not xml. | None | XML of home, studio, six templates, three tools |

## Stripe webhook contract

Verified events:

- `checkout.session.completed` reads `metadata.organizationId` and `metadata.planId` (`starter` default). Grants `plan.monthlyCredits` and upserts the subscription, setting remaining credits to the allowance.
- `invoice.payment_succeeded` finds the subscription by Stripe subscription id and grants `creditsMonthlyAllowance` again.
- `customer.subscription.deleted` sets status `canceled`. It does not zero credits.

Unsigned body is accepted when `stripe-signature` is absent, even if `STRIPE_WEBHOOK_SECRET` is set. Idempotency is `IdempotencyKey.key = event.id`. A failed handler after the insert will not retry.

## Clerk webhook contract

Handled types: `user.created`, `user.updated`, `user.deleted`, `organization.created`, `organizationMembership.created`, `organizationMembership.deleted`. Other types are ignored. Failures are warned and acknowledged.

## Polar and Paddle

Active checkout provider is Polar unless `PAYMENT_PROVIDER=paddle`. Stripe is not selected by `getActivePaymentProviderName`. Stripe remains a webhook writer.

Polar verification uses the `svix` package when `POLAR_WEBHOOK_SECRET` is set and does not start with `whsec_mock` or `polar_whsec_test`. Missing headers return 403 via the route’s error check. Empty secret parses JSON if headers exist.

Paddle requires `paddle-signature`. Empty secret or secrets starting with `pdl_whsec_test` or `whsec_mock` skip HMAC. Comparison is `!==`, not timing-safe.

Both update `subscriptions` through `refreshSubscriptionAllowance` or `upsert` / `updateMany` in the provider files. Org id is taken from webhook metadata (`organizationId`, Polar external customer id). A payer-controlled metadata field is a billing integrity issue if the provider lets customers set it. That provider setting was not verified.

## Social provider contracts

| Platform | Authorize | Token | Publish |
| --- | --- | --- | --- |
| TikTok | `https://www.tiktok.com/v2/auth/authorize/` | `https://open.tiktokapis.com/v2/oauth/token/` | `https://open.tiktokapis.com/v2/post/publish/video/init/` with `PULL_FROM_URL` |
| Instagram | `https://api.instagram.com/oauth/authorize` | `https://api.instagram.com/oauth/access_token` | `https://graph.facebook.com/v20.0/me/media` then `media_publish`. Uses the decrypted token as a page token. Instagram and Facebook Graph are not the same product; this may be the wrong host for an Instagram basic token. Not executed. |
| YouTube | Google OAuth with `youtube.upload`, offline access | `https://oauth2.googleapis.com/token` | Upload function exists in the publisher file. The body was not fully read. |

Scopes in code: TikTok `video.upload`, `video.publish`, `user.info.basic`. Instagram `instagram_basic`, `instagram_content_publish`. YouTube upload scope.

## AI and media providers

| Provider | Module | When it is called |
| --- | --- | --- |
| Google Gemini (`@google/genai`) | `gemini.ts`, `brandAnalyzer.ts`, `hookEngine.ts` | When `GEMINI_API_KEY` is non-empty |
| Microlink | `screenshotService.ts` | During scrape, then the image is saved under `public/uploads/screenshots` |
| Hedra | `talkingAvatarService.ts` | `POST https://api.hedra.com/v1/characters` when `HEDRA_API_KEY` is set |
| Sync Labs | same | `POST https://api.synclabs.so/v2/lipsync` |
| Replicate | same | `POST https://api.replicate.com/v1/predictions` |
| Remotion CLI | `renderEngine.ts` | Local spawn. Lambda config exists and is not what the render route calls |
| AWS S3 / Cloudflare R2 | `mediaStorage.ts` | When bucket and access keys are set |
| Resend | `approvalEmailDispatcher.ts` | Production and `RESEND_API_KEY` |

Circuit breakers `geminiBreaker`, `socialDispatcherBreaker`, and `stripeBreaker` exist. The render route that was read does not wrap Gemini or Stripe in them. Health reports their state.

## Observability sinks

Custom clients post to Sentry’s envelope host, PostHog `/capture/`, and Datadog when keys exist. They also keep events in memory. Official SDKs `@sentry/*` and `posthog-js` are not dependencies. `PostHogProvider` is a local component.

## Idempotency header

The engineering standard asks for `Idempotency-Key` on payments and renders. The render route does not read that header. Stripe uses the event id. Checkout does not store an idempotency key.

## Error leakage

Several handlers return `error.message` to the client (`devops/rollback`, Stripe webhook verification, scrape failures, checkout catch, erasure catch, dispatch catch). Scrape can include the upstream HTTP status. Dev login returns `String(error)` and the session payload including email and user id.

## Dependencies between contracts

Changing `Subscription.planTier` or credit fields requires updates to Stripe plan constants, `TIER_CREDIT_ALLOWANCES`, checkout mock allowances, Polar refresh, and the paywall copy. Changing `ScheduledPost.publishStatus` values requires the publisher, analytics seeder, and approval POST to stay aligned with the Prisma enum. Adding a status in only one place will fail typecheck if the enum is used, which is good. String `Campaign.status` will not.
