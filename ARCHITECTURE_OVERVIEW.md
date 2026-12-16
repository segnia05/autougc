# Reaction Video SaaS — Architecture Overview

**Date:** December 2024  
**Status:** Current State + Future Architecture

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           BROWSER / CLIENT                              │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │   Library   │  │   Studio    │  │  Dashboard  │  │    Admin    │  │
│  │   Browse    │  │   Editor    │  │   Account   │  │     CMS     │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  │
└──────────────┬──────────────┬──────────────┬──────────────┬────────────┘
               │              │              │              │
               │         HTTPS + Clerk Auth  │              │
               │              │              │              │
┌──────────────┴──────────────┴──────────────┴──────────────┴────────────┐
│                      NEXT.JS APP ROUTER (SSR/RSC)                       │
│                                                                         │
│  ┌────────────────────────────────────────────────────────────────┐   │
│  │                     AUTHORIZATION LAYER                        │   │
│  │  • EntitlementService   • UsageLedgerService                   │   │
│  │  • Ownership checks     • Admin verification                   │   │
│  └────────────────────────────────────────────────────────────────┘   │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │   Library   │  │   Studio    │  │   Render    │  │   Social    │  │
│  │   Service   │  │   Service   │  │   Queue     │  │   Service   │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  │
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │
│  │   Payment   │  │   Webhook   │  │    Admin    │  │   Export    │  │
│  │   Service   │  │  Processor  │  │   Service   │  │   Service   │  │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  │
└──────────┬──────────────┬──────────────┬──────────────┬───────────────┘
           │              │              │              │
           ▼              ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     PRISMA ORM + NEON POSTGRESQL                        │
│                                                                         │
│  Organizations  Users  Subscriptions  Entitlements  Assets  Batches    │
│  Projects  Videos  RenderJobs  UsageReservations  SocialAccounts       │
│  ScheduledPosts  Categories  Emotions  Tags  WebhookEvents  Audits     │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐  ┌──────────────────────┐  ┌───────────────────┐
│   CLOUDFLARE R2      │  │      POLAR SDK       │  │   CLERK AUTH      │
│                      │  │                      │  │                   │
│  • Original videos   │  │  • Payments          │  │  • Sign-in/up     │
│  • Preview clips     │  │  • Subscriptions     │  │  • Sessions       │
│  • Exported MP4s     │  │  • Webhooks          │  │  • User IDs       │
│  • Signed URLs       │  │  • Products          │  │  • Admin check    │
└──────────────────────┘  └──────────────────────┘  └───────────────────┘

┌─────────────────────────────────────────────────────────────────────────┐
│                       RENDER WORKER (Separate Process)                  │
│                                                                         │
│  ┌────────────┐    ┌────────────┐    ┌────────────┐    ┌───────────┐  │
│  │   Queue    │───▶│  Remotion  │───▶│     R2     │───▶│  Status   │  │
│  │  Consumer  │    │  Renderer  │    │   Upload   │    │  Update   │  │
│  └────────────┘    └────────────┘    └────────────┘    └───────────┘  │
│                                                                         │
│  • Fetches jobs from queue                                             │
│  • Downloads source from R2                                            │
│  • Renders with Remotion compositor                                    │
│  • Uploads finished MP4 to R2                                          │
│  • Commits usage reservation on success                                │
│  • Releases reservation on failure                                     │
└─────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐                            ┌───────────────────┐
│   TIKTOK API         │                            │  INSTAGRAM API    │
│                      │                            │                   │
│  • OAuth flow        │                            │  • OAuth flow     │
│  • PULL_FROM_URL     │                            │  • Container      │
│  • Status polling    │                            │  • Publish        │
│  • Post ID storage   │                            │  • Media ID       │
└──────────────────────┘                            └───────────────────┘
```

---

## Data Flow Diagrams

### 1. Lifetime Purchase Flow

```
┌──────────┐                                              ┌──────────┐
│  User    │                                              │  Polar   │
└────┬─────┘                                              └────┬─────┘
     │                                                          │
     │ 1. Click "Buy Lifetime $149.99"                         │
     ├──────────────────────────────────────────────────────▶ │
     │                                                          │
     │ 2. Redirect to Polar checkout                           │
     │◀─────────────────────────────────────────────────────── │
     │                                                          │
     │ 3. Complete payment                                     │
     ├──────────────────────────────────────────────────────▶ │
     │                                                          │
     │                                       ┌──────────────┐  │
     │                                       │  Next.js     │  │
     │                                       │  Webhook     │  │
     │                                       └──────┬───────┘  │
     │ 4. checkout.completed webhook                │          │
     │                 ◀─────────────────────────────────────── │
     │                                              │          │
     │                 5. Verify signature          │          │
     │                 6. Check webhook_events      │          │
     │                 7. Insert commercial_entitlement        │
     │                    (kind: launch_library)    │          │
     │                 8. Return 200 OK             │          │
     │                 ─────────────────────────────▶          │
     │                                                          │
     │ 9. User now has access to launch library (3000+ clips)  │
     │    + 50 weekly allowance                                │
```

### 2. Studio Export Flow

```
┌──────────┐    ┌──────────────┐    ┌──────────┐    ┌──────────┐
│  User    │    │  Next.js API │    │  Worker  │    │   R2     │
└────┬─────┘    └──────┬───────┘    └────┬─────┘    └────┬─────┘
     │                 │                  │               │
     │ 1. Click Export │                  │               │
     ├────────────────▶│                  │               │
     │                 │                  │               │
     │                 │ 2. Check entitlement             │
     │                 │ 3. Check allowance (49/50)       │
     │                 │ 4. Reserve 1 unit atomically     │
     │                 │                  │               │
     │                 │ 5. Create Video, RenderJob       │
     │                 │                  │               │
     │                 │ 6. Enqueue job   │               │
     │                 ├─────────────────▶│               │
     │                 │                  │               │
     │ 202 Accepted    │                  │               │
     │◀────────────────┤                  │               │
     │                 │                  │               │
     │                 │                  │ 7. Fetch job  │
     │                 │                  │ 8. Download   │
     │                 │                  │    source     │
     │                 │                  ├──────────────▶│
     │                 │                  │               │
     │                 │                  │ 9. Render     │
     │                 │                  │   (Remotion)  │
     │                 │                  │               │
     │                 │                  │ 10. Upload MP4│
     │                 │                  ├──────────────▶│
     │                 │                  │               │
     │                 │ 11. Mark complete                │
     │                 │     + Commit reservation         │
     │                 │◀─────────────────┤               │
     │                 │                  │               │
     │ 12. Poll status │                  │               │
     ├────────────────▶│                  │               │
     │ Status: completed                  │               │
     │◀────────────────┤                  │               │
     │                 │                  │               │
     │ 13. Download    │                  │               │
     ├────────────────▶│ 14. Sign URL     │               │
     │                 ├──────────────────────────────────▶│
     │ Signed URL      │                  │               │
     │◀────────────────┤                  │               │
     │                 │                  │               │
     │ Now: 48/50 remaining (1 committed) │               │
```

### 3. Publish to TikTok (Shared Allowance)

```
┌──────────┐    ┌──────────────┐    ┌──────────┐    ┌──────────┐
│  User    │    │  Next.js API │    │   R2     │    │  TikTok  │
└────┬─────┘    └──────┬───────┘    └────┬─────┘    └────┬─────┘
     │                 │                  │               │
     │ Click "Publish  │                  │               │
     │  to TikTok"     │                  │               │
     ├────────────────▶│                  │               │
     │                 │                  │               │
     │                 │ 1. Find existing │               │
     │                 │    reservation   │               │
     │                 │    (already committed from export)│
     │                 │                  │               │
     │                 │ 2. Get public URL│               │
     │                 ├─────────────────▶│               │
     │                 │                  │               │
     │                 │ 3. Create ScheduledPost          │
     │                 │                  │               │
     │                 │ 4. Call TikTok API               │
     │                 ├──────────────────────────────────▶│
     │                 │ PULL_FROM_URL(public_url)        │
     │                 │                  │               │
     │                 │ 5. Response: publish_id          │
     │                 │◀──────────────────────────────────┤
     │                 │                  │               │
     │                 │ 6. Store platformPostId          │
     │                 │    NO additional allowance       │
     │                 │    (uses same reservation)       │
     │                 │                  │               │
     │ Success         │                  │               │
     │◀────────────────┤                  │               │
     │                 │                  │               │
     │ Still: 48/50 remaining (same 1 unit for export+publish) │
```

### 4. Weekly Allowance Reset

```
Time: Sunday 00:00 UTC (timezone TBD)

┌────────────────────────────────────────────────────┐
│  Cron Job / Scheduled Task                         │
└──────────────────────┬─────────────────────────────┘
                       │
                       ▼
              Calculate week_key
              (e.g., "2024-W51")
                       │
                       ▼
         ┌─────────────────────────────┐
         │  For each organization:     │
         │                             │
         │  Current week_key != new?   │
         │  → Allowance resets         │
         │                             │
         │  Lifetime: 50/50            │
         │  Monthly: 100/100           │
         └─────────────────────────────┘
                       │
                       ▼
         Previous week's committed
         reservations are historical
         (archived for reporting)
```

---

## Database Schema (Simplified)

### Core Entities

```
Organizations
├── id (PK)
├── name
├── slug (unique)
└── billingEmail

Users
├── id (PK) ← Clerk user ID
├── email
└── fullName

OrganizationMembers
├── organizationId (FK → Organizations)
├── userId (FK → Users)
└── role (owner | admin | editor | viewer)

CommercialEntitlements ⭐ NEW
├── id (PK)
├── organizationId (FK → Organizations)
├── kind (launch_library | subscription_library | content_pack)
├── status (active | expired | refunded)
├── batchId (FK → ReleaseBatches, nullable)
├── provider (polar)
├── providerEventId (unique)
├── periodEndsAt (nullable, for subscriptions)
├── purchasedAt
└── revokedAt

ReactionAssets
├── id (PK)
├── title
├── description
├── pool (launch | subscriber | batch) ⭐ NEW
├── categoryId (FK → AssetCategories)
├── status (draft | published)
├── originalKey (R2 path)
├── previewKey (R2 path) ⭐ NEW
└── posterKey (R2 path)

ReleaseBatches ⭐ NEW
├── id (PK)
├── slug (unique)
├── title
├── status (draft | published | closed)
├── polarProductId (unique)
└── publishedAt

ReleaseBatchAssets ⭐ NEW (Join Table)
├── batchId (FK → ReleaseBatches)
└── assetId (FK → ReactionAssets)

Emotions ⭐ NEW
├── id (PK)
├── slug (unique)
├── name
└── sortOrder

ReactionAssetEmotions ⭐ NEW (Join Table)
├── assetId (FK → ReactionAssets)
├── emotionId (FK → Emotions)
└── isPrimary (boolean)

VideoProjects
├── id (PK)
├── organizationId (FK → Organizations)
├── createdById (FK → Users)
├── sourceAssetId (FK → ReactionAssets)
├── document (JSON) ← Multi-layer schema v2
└── schemaVersion

Videos
├── id (PK)
├── organizationId (FK → Organizations)
├── projectId (FK → Projects) ← Legacy
├── renderStatus (draft | queued | rendering | completed | failed)
├── videoUrl (R2 signed URL)
└── renderJobId (FK → RenderJobs)

UsageReservations ⭐ NEW
├── id (PK)
├── organizationId (FK → Organizations)
├── videoId (FK → Videos) ← Links to output
├── weekKey (string, e.g., "2024-W51")
├── timezone (string)
├── status (reserved | committed | released)
└── reason (string)

WebhookEvents ⭐ NEW
├── id (PK)
├── provider (polar | stripe | tiktok | instagram)
├── eventId (unique per provider)
├── type (string)
├── payloadHash (string)
└── processedAt

SocialAccounts
├── id (PK)
├── organizationId (FK → Organizations)
├── platform (tiktok | instagram)
├── platformUserId
├── encryptedAccessToken
├── encryptedRefreshToken
└── tokenExpiresAt

ScheduledPosts
├── id (PK)
├── videoId (FK → Videos)
├── organizationId (FK → Organizations)
├── socialAccountId (FK → SocialAccounts)
├── publishStatus (pending | processing | published | failed)
├── platformPostId ← Only set if real
├── postUrl ← Only set if real
└── caption
```

---

## Security Architecture

### Authorization Layers

```
┌────────────────────────────────────────────────────────┐
│  Layer 1: Authentication (Clerk)                       │
│  • User identity verification                          │
│  • Session management                                  │
│  • PLATFORM_ADMIN_CLERK_USER_IDS check                 │
└──────────────────┬─────────────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────────────┐
│  Layer 2: Ownership (Organization Scoped)              │
│  • Every query filtered by organizationId              │
│  • No cross-tenant data leakage                        │
│  • Role-based permissions (owner/admin/editor/viewer)  │
└──────────────────┬─────────────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────────────┐
│  Layer 3: Entitlement (Commercial Access)              │
│  • Launch library: Lifetime only                       │
│  • Subscriber library: Active monthly subscription     │
│  • Content packs: Purchased by organization            │
│  • Weekly allowance: Check remaining units             │
└──────────────────┬─────────────────────────────────────┘
                   │
                   ▼
┌────────────────────────────────────────────────────────┐
│  Layer 4: Resource Access (Signed URLs)                │
│  • R2 objects never public                             │
│  • Time-limited signed URLs                            │
│  • Social tokens encrypted at rest                     │
│  • Never send tokens to browser                        │
└────────────────────────────────────────────────────────┘
```

### Trust Boundaries

```
┌─────────────────────────────────────────────────────────────┐
│                      UNTRUSTED ZONE                         │
│  • Browser JavaScript                                       │
│  • User input                                               │
│  • URL parameters                                           │
│  • Cookies (must be signed by Clerk)                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │  HTTPS + Clerk Session Token
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                      TRUSTED ZONE                           │
│  • Next.js Server Components                                │
│  • API Routes                                               │
│  • Server Actions                                           │
│  • Authorization Middleware                                 │
│  • EntitlementService (server-only)                         │
│  • UsageLedgerService (server-only)                         │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │  Prisma + Secure Connection
                       │
┌──────────────────────┴──────────────────────────────────────┐
│                   DATABASE (Neon PostgreSQL)                │
│  • Row-level org filtering (application layer)              │
│  • Foreign key constraints                                  │
│  • Unique constraints                                       │
│  • Indexes for performance + security                       │
└─────────────────────────────────────────────────────────────┘
```

---

## Performance Architecture

### Caching Strategy

```
┌────────────────────────────────────────────────────────┐
│  CDN Layer (Cloudflare)                                │
│  • Static assets                                       │
│  • R2 media via signed URLs                            │
│  • Edge caching for previews                           │
└────────────────┬───────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│  Application Cache (Next.js)                           │
│  • Category/emotion/tag lists (revalidate 1h)         │
│  • Entitlement check results (revalidate on change)   │
│  • Library metadata (revalidate 5min)                 │
│  • User plan info (revalidate on webhook)             │
└────────────────┬───────────────────────────────────────┘
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│  Database (Neon PostgreSQL)                            │
│  • Connection pooling                                  │
│  • Proper indexes                                      │
│  • Pagination for all lists                           │
│  • Avoid N+1 queries                                   │
└────────────────────────────────────────────────────────┘
```

### Render Queue Architecture

```
┌────────────────────────────────────────────────────────┐
│  Web Process (Next.js)                                 │
│  • Accepts export request                              │
│  • Returns 202 Accepted immediately                    │
│  • Enqueues job                                        │
└────────────────┬───────────────────────────────────────┘
                 │
                 │  Job Queue (Redis/BullMQ)
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│  Worker Process (Separate)                             │
│  • Long-lived Node process                             │
│  • Concurrency: 2-4 jobs                               │
│  • Timeout: 30 minutes                                 │
│  • Auto-restart on crash                               │
│  • Process monitoring (PM2/systemd)                    │
└────────────────┬───────────────────────────────────────┘
                 │
                 │  Remotion Renderer
                 │
                 ▼
┌────────────────────────────────────────────────────────┐
│  R2 Storage                                            │
│  • Upload finished MP4                                 │
│  • Generate signed URL                                 │
│  • 90-day retention                                    │
└────────────────────────────────────────────────────────┘
```

---

## Monitoring & Observability

### Metrics to Track

```
Application Metrics:
├── Request rate (rpm)
├── Response time (p50, p95, p99)
├── Error rate (4xx, 5xx)
└── Active sessions

Business Metrics:
├── Checkouts started / completed
├── Webhook processing success rate
├── Entitlements granted
├── Weekly allowance usage
├── Export success rate
└── Publish success rate

Performance Metrics:
├── Database query time
├── R2 upload/download time
├── Render job duration
├── Queue depth
└── Worker utilization

Security Metrics:
├── Failed auth attempts
├── Admin actions
├── Cross-tenant access attempts
└── Webhook signature failures
```

### Error Tracking

```
Errors to Alert On:
├── Webhook processing failures
├── Render job failures (> 5% rate)
├── Database connection errors
├── R2 upload failures
├── Social publish failures
├── Quota reservation conflicts
└── Worker crashes
```

---

## Deployment Architecture

### Current Setup
```
┌────────────────────────────────────────────────────────┐
│  Vercel / Cloud Platform                               │
│  • Next.js App Router                                  │
│  • Automatic deployments                               │
│  • Edge functions                                      │
│  • Environment variables                               │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│  Neon PostgreSQL                                       │
│  • Managed Postgres                                    │
│  • Connection pooling                                  │
│  • Automatic backups                                   │
└────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────┐
│  Cloudflare R2                                         │
│  • S3-compatible storage                               │
│  • CDN delivery                                        │
│  • Signed URLs                                         │
└────────────────────────────────────────────────────────┘
```

### Worker Deployment (Phase 7+)
```
Option 1: Separate VPS/Container
├── Node.js process
├── PM2 or systemd
├── Redis for queue
└── Scaling: Vertical + horizontal

Option 2: Serverless Functions
├── AWS Lambda + Remotion Lambda
├── Auto-scaling
├── SQS for queue
└── Higher cost per render

Option 3: Container (Docker)
├── Docker image with Remotion
├── Kubernetes or ECS
├── Redis/SQS queue
└── Best for high volume
```

---

## Migration Path (Existing → New)

### Phase 1-3: Payments & Entitlements
```
OLD:
- Starter/Growth/Scale plans ($49/$89/$199)
- Monthly credit deduction
- Single library entitlement

NEW:
- Lifetime/Monthly/Packs ($149.99/$50/$30)
- Weekly allowance ledger
- Three entitlement types (launch/subscriber/pack)

Migration:
- Hide old pricing page
- Create new Polar products
- Migrate existing customers (manual decision needed)
- Do NOT auto-migrate without approval
```

### Phase 6: Studio
```
OLD:
- Single text layer
- Schema version 1

NEW:
- Multi-layer (up to 20)
- Schema version 2

Migration:
- Existing projects remain v1
- New projects use v2
- Render supports both versions
- UI auto-upgrades on edit
```

### Phase 7: Rendering
```
OLD:
- In-process worker
- Monthly credit deduction

NEW:
- Separate worker process
- Weekly allowance reservation

Migration:
- Deploy worker separately
- Keep old credit code for non-reaction exports
- New exports use reservation system
- No data migration needed
```

---

## Success Metrics Summary

### Technical Success
- ✅ Zero data corruption
- ✅ Zero unauthorized access
- ✅ Zero double-charges
- ✅ 99.9% uptime
- ✅ < 2s library browse
- ✅ < 30min render time
- ✅ 95%+ render success

### Business Success
- ✅ Correct pricing live
- ✅ Correct allowances enforced
- ✅ Shared export+publish working
- ✅ Content packs purchasable
- ✅ Monthly auto-access to new releases
- ✅ Lifetime permanent access

### User Experience Success
- ✅ Intuitive multi-layer editing
- ✅ Preview matches export exactly
- ✅ Clear allowance display
- ✅ Smooth social publishing
- ✅ Responsive on mobile
- ✅ Accessible (WCAG AA)

---

## Next Steps

1. **Review this architecture** with technical stakeholders
2. **Confirm open decisions** (timezone, preview generation, etc.)
3. **Approve Phase 1 start** (Database & Domain Foundation)
4. **Begin implementation** following phased approach

**Current Status:** ✅ Phase 0 Complete → Ready for Phase 1

