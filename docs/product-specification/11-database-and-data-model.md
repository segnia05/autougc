# 11 — Database and data model

Inspected `prisma/schema.prisma`. Do not add tables that duplicate these.

## Keep and use

| Model | Role |
|---|---|
| `User` | App user. `id` is the Clerk user id in the current auth mapping. |
| `Organization`, `OrganizationMember` | Tenant and role (`owner`, `admin`, `editor`). |
| `ReactionAsset`, `AssetCategory`, `AssetTag`, `ReactionAssetTag`, `AssetLicense` | Catalog and rights. |
| `VideoProject` | Studio project and JSON document. |
| `Video`, `RenderJob` | Finished output and render status. `RenderJob.payload` holds the reaction document for the worker. |
| `SocialAccount`, `ScheduledPost` | Connection and publish/schedule record. |
| `LibraryEntitlement` | Single library grant. Insufficient for three products; extend, do not ignore. |
| `Subscription`, `CreditTransaction` | Current monthly credits. Weekly allowance should not be stuffed into `creditsRemaining` or the two counters will lie. |

`Project` and `Script` are the older ad campaign records. Reaction export still creates them so the `Video` foreign key is satisfied. A later migration may point `Video` at `VideoProject` directly. Until then, do not delete `Project` creation on export or renders will fail.

## Add

Names are recommendations.

### `emotions` and `reaction_asset_emotions`

`emotions`: id, slug unique, name, sortOrder, active.  
Join: assetId, emotionId, `isPrimary` boolean. At most one primary per asset (partial unique index).

### `release_batches` and `release_batch_assets`

Batch: id, slug unique, title, status, publishedAt, polarProductId unique.  
Join: batchId, assetId, primary key both columns.

### `asset pool`

Column on `reaction_assets`: `pool` enum `launch | subscriber | batch`. If `batch`, the join row is required before publish.

### `entitlements` (or extend `library_entitlements`)

Fields: organizationId, kind (`launch_library`, `subscription_library`, `content_pack`), status, batchId nullable, provider, providerEventId unique, periodEndsAt nullable, purchasedAt, revokedAt.

A lifetime purchase inserts `launch_library`. A monthly invoice inserts or updates `subscription_library` and `periodEndsAt`. A pack inserts `content_pack` with `batchId`. Unique `(organizationId, kind, batchId)` so a pack cannot be owned twice. For launch and subscription, `batchId` is null and the unique key must treat nulls as equal (use a sentinel or two partial unique indexes).

### `usage_reservations`

organizationId, renderedOutputId (video id), weekKey, timezone, status (`reserved`, `committed`, `released`), reason, createdAt.  
Unique `(organizationId, renderedOutputId)` for the finished-output family so export and publish share one row.

### `webhook_events`

provider, eventId unique, type, processedAt, payload hash. Processing a duplicate id returns success without a second write.

## Changes to existing columns

- `asset_categories`: `sortOrder Int`, `active Boolean` default true.
- `scheduled_posts`: keep `platformPostId` and `postUrl`. `postUrl` stays null unless the provider sent an URL.
- `videos`: optional `allowanceCommittedAt` if the reservation row is enough, do not duplicate. The reservation row is the source of truth.

## Indexes

- Library list: `(pool, status, publishedAt)`, existing `(categoryId, status)`.
- Entitlements: `(organizationId, kind, status)`.
- Usage: `(organizationId, weekKey, status)`.
- Jobs: existing `(status, createdAt)` on render jobs. Add `(publishStatus, scheduledFor)` which already exists on scheduled posts.

## Transactions

Export: create video row, render job, and reservation in one transaction, then enqueue.  
Webhook: insert webhook event and entitlement in one transaction.  
Publish claim: `updateMany` where status is pending. If count is 0, another worker took it.

## Retention

Documented in settings behavior already: erasure deletes studio projects and non-live videos in SQL and does not delete R2 objects or reaction assets. Pack and payment rows are financial records. Recommendation: keep them after erasure, with the user id detached or hashed, because tax records may be required. That retention choice is an open decision.

## Migrations

`prisma migrate status` has historically not matched SQL applied with `db execute`. Do not run `migrate deploy` against production until the history is reconciled. New SQL should be a forward-only migration reviewed before it runs. This documentation pass did not apply SQL.

## Authorization on rows

Every read of `VideoProject`, `Video`, `ScheduledPost`, and `SocialAccount` filters by `organizationId` from the Clerk session. Asset reads for Studio additionally check entitlement. Admin routes check the Clerk allowlist.
