# Database architecture

Source of truth: `prisma/schema.prisma`. Provider `postgresql`. Connection `DATABASE_URL`. Direct connection `DIRECT_URL` for Prisma CLI. Client generator `prisma-client-js`.

There is no `prisma/migrations` directory, no seed script, and no `prisma` script in `package.json`. Applying this schema is an out-of-band `prisma db push` or a migration that has not been committed. Which of those a given database used is unknown.

Mapped table names are snake_case via `@@map`. Enums are Prisma enums.

## Tenancy and users

### `organizations`

| Column | Type | Notes |
| --- | --- | --- |
| id | String PK | Often a Clerk org id or `org_<user>` rather than the UUID default |
| name | String | |
| slug | String unique | Also indexed |
| billing_email | String | |
| created_at, updated_at | DateTime | |

Relations: members, one subscription, credit transactions, projects, videos, social accounts, scheduled posts, campaigns. Delete behavior is defined on the child side.

### `users`

| Column | Type | Notes |
| --- | --- | --- |
| id | String PK | Clerk user id when provisioned by webhook or `getAuthContext` |
| email | String unique | Indexed |
| full_name, avatar_url | String? | |
| password_hash | String? | Column exists. No route reads or writes it. |
| email_verified_at | DateTime? | Not set by the Clerk webhook code that was read. |
| created_at, updated_at | DateTime | |

### `organization_members`

| Column | Type | Notes |
| --- | --- | --- |
| id | String PK | |
| organization_id, user_id | String | Both indexed. Composite unique. |
| role | Role | `owner`, `admin`, `editor`, `viewer`. Default `editor`. |
| created_at | DateTime | |

`onDelete: Cascade` from both organization and user.

`Project.createdByUserId` references `User` with no `onDelete` in the schema block, so the database default is restrict. Deleting a user who still owns projects fails. Clerk `user.deleted` calls `prisma.user.delete` and will throw in that case. The webhook catches and still returns 200.

## Billing

### `subscriptions`

One per organization (`organization_id` unique).

| Column | Type | Default in schema |
| --- | --- | --- |
| stripe_customer_id | String unique | Required even for Polar/Paddle. Code writes synthetic `cus_*` or provider prefixes. |
| stripe_subscription_id | String? unique | |
| plan_tier | PlanTier | `free`. Enum: `free`, `starter`, `growth`, `scale`. |
| status | SubscriptionStatus | `active`. Enum: `active`, `trialing`, `past_due`, `canceled`, `unpaid`. |
| credits_monthly_allowance | Int | 3 |
| credits_remaining | Int | 3 |
| current_period_start | DateTime | now |
| current_period_end | DateTime | required, no default |
| cancel_at_period_end | Boolean | false |

Application code creates rows with allowance 0 and remaining 0. Webhook upgrades overwrite the balance rather than reconciling the ledger. `past_due` and `unpaid` are not checked before `deductCredit`.

### `credit_transactions`

Append-only in intent. Columns: id, organization_id, user_id nullable, amount (negative deduction, positive grant), balance_after, reason, reference_id, created_at.

Indexes: `(organization_id, created_at DESC)`.

User delete sets `user_id` null (`onDelete: SetNull`). Organization delete cascades.

No unique constraint on `(reason, reference_id)`. Stripe idempotency is a separate table, not a unique ledger key. `invoice.payment_succeeded` calls `grantCredits`, which increments. `checkout.session.completed` also grants and then sets `creditsRemaining` to the plan allowance. A single subscription can be credited twice for one checkout. Renewal grants add on top of the remaining balance, while `refreshSubscriptionAllowance` (used by Polar cycle handling) resets to the allowance. Stripe and Polar do not implement the same policy.

## Projects and creatives

### `projects`

Tenant-owned brand workspace. Fields include target URL, brand name, colors, summary, audience, competitors (`String[]`), goals, screenshot URL, country, timezone, posting cadence, preferred hour. Index `(organization_id, created_at DESC)`.

`created_by_user_id` is required. Onboarding without a session uses the fixed id `usr_onboarded_founder`.

### `scraped_assets`

`project_id` cascade. `asset_type` enum: image, logo, heading, benefit, review. `url`, `content_text`, `metadata` Json. Index on `project_id`.

### `scripts`

`project_id` cascade. `angle_type` enum: `negative_hook`, `secret_hack`, `problem_agitation`. Hook, body, CTA, full text, visual cues Json, caption, hashtags. Index on `project_id`.

### `videos`

Belongs to project, organization, and script. Script delete cascades videos. Fields: voice, creator, archetype, aspect ratio, duration `Decimal(4,2)`, watermark flag, audio/video/thumbnail URLs, `render_status` enum (`draft`, `queued`, `rendering`, `completed`, `failed`), render job id, error message.

Indexes: `(organization_id, render_status)`, `(organization_id, created_at DESC)`, `(created_at DESC)`.

Render route generates ids like `vid_<random>` and passes them to `video.create`. That matches the String PK. Async queue path returns before this insert in the section that was read. A queued job can exist only in memory with no `videos` row.

## Social and campaigns

### `social_accounts`

Unique `(organization_id, platform, platform_user_id)`. Platform enum: `tiktok`, `instagram`, `youtube`. Stores `encrypted_access_token` and optional refresh token. Code also writes plaintext placeholders (`analytics_sync_token_tt`, `vault_self_publishing_token`). Those values are not AES-GCM payloads.

### `scheduled_posts`

Links video, organization, social account, optional campaign. Status enum: `pending`, `processing`, `published`, `failed`, `held`. Approval enum: `none`, `awaiting_approval`, `approved`, `rejected`, `expired`.

Indexes: `(organization_id, scheduled_for)`, `(organization_id, publish_status)`, `(publish_status, scheduled_for)`, `campaign_id`.

The dispatcher queries `publish_status = pending AND scheduled_for <= now()` with `take: 25` and no approval filter. An unapproved post that is still `pending` can be dispatched.

`approved_by_ip` stores the forwarded IP from the approval request.

Campaign delete sets `campaign_id` null. Video, org, and account deletes cascade posts.

### `campaigns`

`status` is a free String (`active` default), not an enum. Cadence and timezone are strings. Index `(organization_id, status)`.

## Creator catalog

`creator_personas`, `creator_stems`, and `voice_models` are global tables with no `organization_id`. They are reference data. No route in the Prisma usage search inserts them. The studio UI uses `src/lib/creators/registry.ts` in memory. The tables can be empty while the UI still shows creators.

`approval_tokens`: `token_hash` is unique, but `generateApprovalToken` stores the full token (`payload.hmac`), not a hash. Indexes on `(token_hash, consumed)` and `scheduled_post_id`. Cascade with the post.

## Idempotency

`idempotency_keys`: unique `key`, plus `scope`, optional `response` Json, `expires_at`. Indexes on `(key, scope)` and `expires_at`. Stripe webhook inserts `key = event.id`. There is no cleanup job for expired rows. The unique constraint does not include `scope`, so the same key cannot be reused in another scope.

## Relationship map

```
User 1---* OrganizationMember *---1 Organization 1---1 Subscription
Organization 1---* CreditTransaction
Organization 1---* Project 1---* ScrapedAsset
Project 1---* Script 1---* Video *---1 Organization
Video 1---* ScheduledPost *---1 SocialAccount *---1 Organization
Campaign 1---* ScheduledPost
ScheduledPost 1---* ApprovalToken
CreatorPersona 1---* CreatorStem
VoiceModel (standalone)
IdempotencyKey (standalone)
```

## Query patterns and transactions

- Credits: interactive `$transaction` around read, `decrement` or `increment`, and ledger insert. Timeout 20 seconds. The read-then-decrement is not `UPDATE ... WHERE credits_remaining >= $amount`.
- Publisher claim: `updateMany` where `id` and `publishStatus = pending`. That is a real compare-and-set for the status column.
- Health: `prisma.$queryRaw\`SELECT 1\``. No `$queryRawUnsafe` in `src`.
- Tenant scoping is inconsistent. Handlers that have `authContext.orgId` usually filter by it. When auth is missing they call `organization.findFirst({ orderBy: { createdAt: "desc" } })`, which is global, not a tenant filter.
- Analytics GET loads accounts, then posts with video and script, then may update or insert. A dashboard view is a write transaction in disguise.
- Compliance export loads user, org, projects, scripts, videos, accounts, and posts in separate queries. Fine at small N. Unbounded `findMany` with no `take` on projects, scripts, videos, and posts.

## Integrity risks

| Risk | Evidence |
| --- | --- |
| No migrations | Only `schema.prisma`. Production drift cannot be reviewed as SQL. |
| Balance race | `deductCredit` checks then decrements. |
| Double credit on Stripe checkout | `grantCredits` then upsert sets remaining to the plan amount, and invoice success grants again. |
| Stripe vs Polar renewal semantics | Increment versus reset. |
| Demo writes on GET | Analytics, videos, schedule, accounts. |
| Plaintext tokens in an encrypted column | Seeded account rows. |
| Approval not required by the worker | `processScheduledPostsOnce` ignores `approvalStatus`. |
| Global creator tables unused | UI registry is separate. |
| `password_hash` unused | Dead credential column. |
| Fixed onboarding user id | `usr_onboarded_founder` can collide across anonymous completions and attach projects to one user. |
| Synthetic Stripe customer ids | Unique constraint will throw if two code paths generate the same `cus_${id.slice(-12)}`. |
| Erasure does not delete tenant data | User email is rewritten. Projects, videos, and posts remain. |
| No index on `scheduled_posts.approval_status` | Approval queue filters were not given a dedicated index. Low priority until that query is hot. |
| `videos.script_id` required | Every video needs a script row, so render and seed paths insert placeholder scripts. |

## Data ownership

The organization owns product data. Users own memberships. Creator personas and voice models are global. Idempotency keys are operational, not tenant-scoped (no `organization_id`).

Deleting an organization cascades members, subscription, credits, projects, assets, scripts, videos, accounts, posts, and campaigns. That is the closest thing to tenant deletion. The erasure endpoint does not do this.

## Unknown

Row counts, existing indexes that were added by hand in Neon, and whether `DIRECT_URL` is set in any deployed environment. The schema’s `@@index([slug])` on organizations duplicates the unique constraint on `slug`. Harmless, not a functional bug.
