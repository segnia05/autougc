# 02 — Existing codebase audit

Inspection date: 11 December 2026. Read-only. Versions are from `package.json` unless noted.

## Stack that is actually installed

| Piece | Actual |
|---|---|
| App | Next.js 16.4.3 App Router, React 19.3.0, TypeScript 5 |
| Style | Tailwind CSS 4 |
| Database | PostgreSQL via Prisma 6.4.1. Host in prior operations was Neon. `DATABASE_URL` is environment-only and was not printed. |
| Auth | Clerk (`@clerk/nextjs` 7.9.20) |
| Payments | Polar SDK is the active checkout path. Stripe and Paddle packages are installed. Stripe and Paddle webhook routes return HTTP 410 and do not grant credits. |
| Object storage | `@aws-sdk/client-s3` 3.1162.0 against Cloudflare R2 (`R2_*` env). |
| Video | Remotion 4.0.538 (`@remotion/player`, bundler, renderer). No FFmpeg binary in the app. Remotion ships its own compositor ffmpeg for frame extraction. |
| Validation | Zod 4 |

`export const dynamic` is incompatible with this app's `cacheComponents` setting and has already crashed routes. Do not add it.

## Routes that matter

Public: `/`, `/library`, `/library/[id]`, `/pricing`, `/privacy`, `/terms`, `/cookies`, `/retention`, `/blog`, `/contact`, `/sign-in`, `/sign-up`.

Signed-in app shell: `/dashboard`, `/campaigns` (labeled Exports), `/studio`, `/analytics`, `/settings`, `/brand`, `/settings/integrations`.

Admin: `/admin/library`.

Leftover ad-product pages still in the tree: `/templates`, `/tools`, `/onboarding`, `/brands`, `/radar`. They are not the reaction product.

API groups under `src/app/api/v1/`: library, projects, scripts, videos, billing, webhooks, social, admin library, compliance, analytics, workspace, campaigns.

## Data that exists

Prisma models include Organization, User, OrganizationMember, Subscription, CreditTransaction, Project, Script, Video, RenderJob, SocialAccount, ScheduledPost, AssetCategory, AssetTag, ReactionAsset, ReactionAssetTag, AssetLicense, LibraryEntitlement, VideoProject.

There is **no** release-batch table, content-pack purchase table, weekly usage ledger, emotion table, or publishing-job table separate from `ScheduledPost`.

`ReactionAsset` stores poster, preview, and original keys. The admin UI uploads only the original. Public playback signs `originalKey`. A separate two-second preview file is not required to publish.

`VideoProject.document` is JSON validated by `projectDocumentSchema`: schema version 1, up to 20 text elements, position as 0–1 center point, style for font, size, color, align, weight, italic, background, shadow. The Studio UI writes **one** element covering the whole clip.

## What works (verified in earlier build sessions, not re-run for this audit)

- One published clip was stored in R2 and played from a signed URL. Metadata was corrected to 720×1280 and about 10.03 seconds. Catalog scale is one clip, not thousands.
- Platform admin can open Studio without a library purchase. Customers need `library_entitlements`.
- Export of that clip was confirmed by the owner. The worker downloads the MP4 locally because a remote Remotion fetch stalled. Preview font size is scaled to the player frame.
- Checkout return does not grant library access. Polar classification keeps a refunded entitlement refunded.
- Analytics copy no longer claims a live metric sync. Stored views default to 0 and the UI says "Not retrieved".
- Account export omits social tokens. Erasure does not delete library assets or claim storage files and live posts were removed.

## Partial

- Monthly plans in the UI are Starter $49/20, Growth $89/60, Scale $199/180. `planCatalog.ts` still describes them as ad-volume plans. This contradicts the approved Lifetime/Monthly model.
- Library checkout exists (`POLAR_LIBRARY_PRODUCT_ID`) but the price is not stored in code. The pricing page does not invent it. Live purchase was intentionally not completed.
- Schedule creates a `ScheduledPost` only for a completed video with a public HTTPS URL, an active TikTok or Instagram account, and configured app credentials. The publisher can call TikTok and Instagram. Success previously invented a TikTok URL; that was removed. A live post has not been verified.
- Render queue is in-process (`kickRenderQueue`), max two jobs per pump, and a stuck `rendering` row blocks another export of the same project.
- Admin upload is one original MP4. License is attached in code. No emotion, batch, bulk upload, or two-second preview workflow.

## Missing relative to the approved spec

- Lifetime $149.99, Monthly $50, pack $30.
- Launch library versus subscription library versus release batch.
- Weekly allowance of 50 or 100 shared by download and publish, with one charge per finished output.
- Multi-layer editing UI, captions, animations, layer resize.
- Separate preview rendition.
- Durable worker process.
- Metrics sync from TikTok or Instagram.

## Security notes from the code

- `getAuthContext` is Clerk-based. Header impersonation was removed in earlier work.
- Admin is `PLATFORM_ADMIN_CLERK_USER_IDS`, not a database role.
- Social tokens are encrypted. The client account list does not return them.
- Webhook signature verification exists on the Polar path. Unsigned credit grants were stopped.
- Stripe route returns 410.

## Do not rebuild

Clerk, the R2 presign helpers, the reaction asset tables, Remotion `ReactionOverlay`, the project document schema (extend it; do not replace it blindly), and the export MP4 `ftyp` check.
