# Critical user flows

Sequences below are reconstructed from route and UI `fetch` calls. They were not executed in a browser during this investigation. Where a step depends on environment or database availability, that is stated.

## 1. First visit and scrape from the homepage

1. Browser loads `/`, a client component.
2. The page fetches `GET /api/v1/billing/plans`.
3. `BrandExtractorModal` can POST `/api/v1/projects/scrape` with a URL.
4. Middleware allows that path without Clerk.
5. CSRF origin check runs. Rate limit is 15 requests per minute per forwarded IP.
6. Zod requires a URL. `scrapeUrl` rejects non-http(s), localhost, link-local metadata hosts, and literal private IPv4. It then `fetch`es the URL. Redirects are followed by the platform fetch. DNS is not resolved before the request.
7. `analyzeBrandIntelligence` calls Gemini when a key exists.
8. If the body includes `organizationId` and that org and a member exist, a `Project` and `ScrapedAsset` rows are inserted for the first member found.
9. The response returns brand fields and either a real project id or `preview_<random>`.
10. The UI keeps the result in component state. Nothing in this flow sets `autougc_onboarded`.

Failure: invalid URL 400, CSRF 403, rate limit 429, upstream HTTP or Gemini failure 422 with the error message.

## 2. Sign-up to onboarding

1. User opens `/sign-up`. Clerk renders the form.
2. After Clerk creates a session, the configured fallback redirect is `/onboarding` if the env example is what is deployed. The live Clerk dashboard value was not verified.
3. Middleware sees a Clerk `userId`. If `autougc_onboarded` is not `true`, any protected route except `/onboarding` redirects to `/onboarding`.
4. Onboarding step one collects founder fields. Step two collects or scrapes the brand.
5. Client POSTs `/api/v1/onboarding/complete` with URL, founder name, brand, audience, and related fields.
6. If `getAuthContext` returns null, the handler uses user id `usr_onboarded_founder` and an org id derived from the brand slug.
7. It upserts `User`, upserts `Organization` by slug, creates a free subscription at 0 credits, upserts membership, and creates a `Project`.
8. On success the route sets non-`httpOnly` cookies `autougc_onboarded=true`, `autougc_brand_name`, and `autougc_org_id`. Middleware treats the onboarded cookie as permission to open the dashboard. The `catch` path still returns `{ success: true, fallback: true }` and still sets `autougc_onboarded`, so a failed save also lets the browser into the app.

Clerk `user.created` webhook can create the same personal org earlier, with id `org_<clerkId>`. Onboarding may create a second org keyed by brand slug. Two workspaces for one person is possible. Which one `getAuthContext` picks depends on `memberships[0]` when no Clerk org is active. Order of that relation is not specified in the query.

## 3. Generate a script and render a video

1. User opens `/studio`. Middleware requires the bypass cookie or a Clerk session.
2. Studio loads subscription and workspace:
   - `GET /api/v1/billing/subscription`
   - `GET /api/v1/workspace/active`
3. User edits hook, body, and CTA. Optional `POST /api/v1/scripts/generate`.
4. Preview uses Remotion player on the client with the script and selected creator. Voice preview calls `POST /api/v1/audio/synthesize`, which returns timestamps and an empty `audioUrl`.
5. Export POSTs `/api/v1/videos/render` with `async` default true.
6. CSRF, auth context, and org rate limit run.
7. `deductCredit(orgId, videoId, 1, userId)` runs before the job is durable. The video id is `vid_<random>` and may not exist as a row yet.
8. If the balance is too low, 402 and the paywall modal can open.
9. Otherwise the in-memory queue returns 202 `{ jobId, videoId, pollUrl }`.
10. The client polls `GET /api/v1/videos/render/status`.
11. The worker, if it runs in the same process, calls `renderUgcVideo`, which spawns `scripts/renderUgcCli.mjs` and writes `public/renders/<videoId>.mp4`.
12. Sync mode ( `async: false` ) synthesizes timestamps, renders, and inserts `Project` (if missing), `Script`, and `Video` with `hasWatermark` when `planTier === "free"`. Render exceptions fall back to `/videos/creator-sarah.mp4`, which is gitignored and absent from this workspace.

Failure modes: process restart loses the job after the credit was taken. No refund path was seen in the async 202 branch. Replica B cannot see replica A’s job. Insufficient credits do not start a job. Prisma errors inside `deductCredit` fall through to an in-memory balance that starts at 0, so a database outage looks like an empty wallet unless something previously granted into `devBalances`.

## 4. Connect a social account

1. Settings or dashboard calls `GET /api/v1/social/connect/:platform`.
2. Handler uses `getAuthContext` and `buildAuthRedirectUrl`.
3. State is HMAC of org id, platform, timestamp, and nonce.
4. Provider redirects to `/api/v1/social/callback/:platform`.
5. `exchangeCodeForTokens` returns mock tokens if TikTok, Instagram, and Google client ids are all unset, or if the code starts with `mock_code_`.
6. Callback upserts `social_accounts` with `encryptToken` applied on the real path. The callback file’s encrypt call was not re-read line by line; `oauth.ts` returns plaintext tokens to the caller, and the route is responsible for encryption. Confirm before changing that route.
7. If credentials are missing, the publisher later treats tokens that successfully decrypt and start with `mock_` as success, or skips the live API when the platform env var is missing. Decrypt runs first.

## 5. Schedule and approve

1. Dashboard `GET /api/v1/social/accounts` and `GET /api/v1/social/schedule`.
2. If the org has no rows, those handlers create sample accounts, scripts, videos, and posts.
3. User submits `SchedulePostModal` to `POST /api/v1/social/schedule`.
4. Handler resolves a video or creates project, script, and video, resolves or creates a social account, and inserts `scheduled_posts`.
5. Approval email dispatcher, when invoked, creates an approval token and, in production with `RESEND_API_KEY`, POSTs to `https://api.resend.com/emails`.
6. Founder opens `GET /api/v1/campaigns/approve?token=...`. HMAC is checked. The post becomes `approved`. HTML is returned.
7. Dashboard can also POST `{ scheduledPostId, action: "approve" | "reject" | "mark_published" }` with no token and no org check.
8. `InteractiveMonthlyCalendar` sends `DELETE /api/v1/social/schedule?id=`. The route file exports POST and GET only. That call cannot succeed.

## 6. Publish due posts

1. Something calls `POST /api/v1/campaigns/dispatch-due` or GET, which calls POST.
2. Authorization is the weak check described in the auth document. The query is global: pending posts with `scheduledFor <= now`, limit 25, any organization.
3. Each row is claimed by setting `processing`.
4. If the video URL is missing or render status is not `completed`, the code stores `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4`, marks the video completed, and deducts a credit.
5. `dispatchPostToPlatform` decrypts the token and either mocks or calls the platform.
6. Success sets `published` and `platformPostId`. Failure increments `retryCount` and returns the row to `pending` until retry count is 3, then `failed`.
7. Approval status is not consulted. `requireApproval` is not consulted.

There is no in-repo scheduler. Until an external cron exists, posts stay pending. If analytics GET runs first, it may mark posts published with fake metrics and skip this worker.

## 7. View analytics

1. `/analytics` fetches `GET /api/v1/analytics` and workspace.
2. Org resolution can fall through to the latest organization.
3. If there are no active social accounts, the handler creates TikTok and Instagram rows with plaintext tokens.
4. If there are no published posts, it either stamps up to three existing posts as published with fixed view counts or creates published posts from existing videos.
5. The page renders those totals. They are not platform API reads. A search of `src` did not find a TikTok or Instagram insights client.

## 8. Upgrade plan

1. Pricing page or paywall loads `GET /api/v1/billing/plans`.
2. Client POSTs `/api/v1/billing/checkout` with `planId` or `planTier`.
3. Middleware does not list checkout as public, so Clerk `auth.protect()` runs unless `x-user-id` is set.
4. Org id is auth context or `x-organization-id`.
5. If Polar or Paddle env is incomplete, 400 lists missing variable names.
6. If the access token matches the mock prefixes in the route, the handler upserts `Subscription` to the tier and credit allowance and returns a dashboard URL with `upgraded=true`. No card is charged.
7. Otherwise `createActiveCheckoutSession` redirects to the provider.
8. Provider webhooks are supposed to update the subscription. Stripe’s route can also do that, and it accepts unsigned JSON when the signature header is missing.

Return path is `/dashboard?tab=billing&upgraded=true`. Whether the dashboard reads `tab=billing` was not verified.

## 9. Export or erase personal data

1. Client calls `GET /api/v1/compliance/export` or `POST /api/v1/compliance/erasure` with email confirmation and `acknowledgeIrreversible: true`.
2. `getAuthContext` must return a user.
3. Export reads user, org, projects, scripts, videos, accounts, and posts for that org. Token fields are selected in the route; whether ciphertext is included should be treated as sensitive until stripped. The select list in the portion around the social account query should be reviewed before enabling the endpoint. This investigation saw `findMany` on social accounts in the export route.
4. Erasure overwrites tokens, sets pending posts to `held`, and changes the user email to `erased_<hash>@deleted.autougc.ai`. It returns a SHA-256 of a JSON certificate. That hash is not a signature from a key. Projects and videos remain. Clerk is not deleted.

## 10. Operator health check

1. `GET /api/health?probe=liveness` returns `{ status: "ok" }` without touching the database.
2. `GET /api/health` runs `SELECT 1`. On failure it still returns HTTP 200 with `status: "degraded"` because `isHealthy` is true for both `healthy` and `degraded`. Kubernetes readiness will not remove a pod that cannot reach Postgres.
