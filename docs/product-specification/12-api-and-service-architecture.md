# 12 — API and service architecture

## Process split

| Process | Responsibility |
|---|---|
| Next.js server | Pages, route handlers, webhooks, presigns, entitlement checks. Returns quickly. |
| Media worker | Preview generation, Remotion render, upload of outputs. |
| Publish worker | Due posts, token refresh, platform calls. May be the same process as the media worker with two queues. |

Do not call Remotion inside the route handler. `kickRenderQueue` in the web process is the current implementation and the thing to replace.

Queue technology is not in the repo (no Redis, no SQS). Recommendation: a database-backed queue using `render_jobs` and `scheduled_posts` with `UPDATE ... WHERE status` claims, plus a worker started as a separate Node process on a host that can run Remotion. Add Redis only if two workers need a lock beyond the SQL claim. The SQL claim is enough for a single worker and is already the pattern in `processScheduledPostsOnce`.

## Services to keep

- `getAuthContext` / `requireTenant` for Clerk and organization.
- `platformAdmin` allowlist.
- `library` catalog queries and publish policy.
- `projectDocument` Zod schema.
- R2 presign and download helpers in `libraryObjects.ts`.
- Polar webhook verification and `classifyPolarCommerceEvent`.
- Social OAuth state, token encryption, schedule route checks.
- Remotion `ReactionOverlay` and `reactionPreviewFit`.

## Route groups

### Catalog

- `GET /api/v1/library` list. Add pool and emotion filters when those columns exist.
- `GET /api/v1/library/:id/preview` playback URL.
- `GET /api/v1/library/:id/original` master download, still entitlement and `downloadAllowed`.

### Projects

- `POST /api/v1/projects` create or reopen from `sourceAssetId`.
- `GET/PATCH /api/v1/projects/:id` load and save document.
- `POST /api/v1/projects/:id/export` enqueue render.

### Billing

- `POST /api/v1/billing/checkout` for a plan. Target body: `lifetime` or `monthly`, not starter/growth/scale.
- `POST /api/v1/billing/library-checkout` becomes lifetime checkout or is replaced by the plan checkout. Do not leave two products that both mean "the library".
- `POST /api/v1/billing/packs/:batchId/checkout` new.
- `POST /api/v1/webhooks/polar` only writer of entitlements.
- Stripe and Paddle routes stay 410.

### Social

- Connect, callback, schedule, accounts GET, accounts DELETE.
- `POST /api/v1/campaigns/dispatch-due` remains the cron entry. Rename only if clients are updated together. Behavior stays: shared secret header, no browser session.

### Admin

- Asset CRUD, upload, publish, archive.
- Batch CRUD and attach assets.
- Job lists.

### Account

- `GET /api/v1/workspace/active` plan and credits. Today it can omit a brand. Home must tolerate that.
- `GET /api/v1/compliance/export` owner or org admin.
- `POST /api/v1/compliance/erasure` owner, email match, acknowledgement.

## Idempotency

- Webhook: unique provider event id.
- Export: one active job per project. A completed output can be downloaded again without a new render.
- Publish: store platform id; do not call init again after acceptance.
- Allowance: one reservation row per video id.

## Errors

Clients receive a stable `code` and a short message. No stack traces, no tokens, no signed URLs in error strings. The render error helper already strips `https://` URLs. Keep that on publish errors.

## Configuration

Environment names already used: `DATABASE_URL`, Clerk keys, `POLAR_ACCESS_TOKEN`, `POLAR_WEBHOOK_SECRET`, product ids, `R2_*`, `PLATFORM_ADMIN_CLERK_USER_IDS`, `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`, `INSTAGRAM_CLIENT_ID`, `INSTAGRAM_CLIENT_SECRET`, `ENCRYPTION_SECRET`, `AUTH_SECRET`, `CRON_SECRET`.

New names, recommendation: `POLAR_LIFETIME_PRODUCT_ID`, `POLAR_MONTHLY_PRODUCT_ID`, `ALLOWANCE_TIMEZONE` default `UTC`. Pack product ids live on the batch row, not one global env var.
