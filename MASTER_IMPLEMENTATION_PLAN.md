# Reaction Video SaaS — Master Implementation Plan

**Date:** December 2024  
**Status:** Phase 0 — Planning & Repository Understanding  
**Mission:** Build a production-ready reaction video SaaS following the approved specification and phased implementation approach

---

## Executive Summary

### Product Overview
AutoUGC is a reaction-video SaaS where operators upload reaction clips, customers browse the library, open clips in Studio to add text overlays/captions/animations, and either download the finished MP4 or publish directly to TikTok/Instagram. The original reaction video remains unchanged.

### Current State Assessment

**What Works:**
- Next.js 16.4.3 App Router with React 19.3, TypeScript 5, Tailwind 4
- Clerk authentication with platform admin allowlist
- Prisma 6.4.1 with Neon PostgreSQL
- Cloudflare R2 object storage with signed URLs
- Basic reaction asset catalog with one published clip
- Studio with single text overlay (position, font, size, color, alignment, background, shadow)
- Export rendering with Remotion 4.0.538
- Polar webhook processing with signature verification
- TikTok/Instagram OAuth boundaries with encrypted tokens
- Basic library entitlement system

**Critical Gaps:**
- Current pricing: Starter $49/20, Growth $89/60, Scale $199/180 ❌
- Approved pricing: Lifetime $149.99, Monthly $50, Packs $30 ✅
- Monthly credit system instead of weekly allowance ledger
- No launch/subscriber library split or release batches
- Single text layer only (need multi-layer, timing, captions, animations)
- In-process render queue (dies on restart)
- No two-second preview files
- Export and publish consume separate allowances (should be shared)
- No emotion tags or content pack purchases

### Implementation Philosophy

**Non-negotiable Principles:**
1. **Documentation-first**: Read all relevant specs before implementing
2. **Phase gates**: Never skip to next phase without verification
3. **Preserve working code**: Don't rebuild Clerk, R2, Remotion, or working features
4. **Test thoroughly**: Verify positive/negative authorization, webhooks, quota, rendering
5. **Security by default**: Server-side auth, ownership checks, signed URLs, webhook verification
6. **Production ready**: Safe migrations, idempotent webhooks, durable workers, monitoring

---

## Technology Stack

### Core Infrastructure
- **Framework**: Next.js 16.4.3 App Router
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Database**: Neon PostgreSQL via Prisma 6.4.1
- **Authentication**: Clerk 7.9.20
- **Payments**: Polar SDK 1.0.2
- **Storage**: Cloudflare R2 (AWS SDK 3.1162.0)
- **Video**: Remotion 4.0.538 (bundler, player, renderer)
- **Validation**: Zod 4.6.7

### Key Dependencies
- `@clerk/nextjs`: 7.9.20
- `@polar-sh/sdk`: 1.0.2
- `@prisma/client`: 6.4.1
- `@remotion/renderer`: 4.0.538
- `framer-motion`: 14.6.0
- `lucide-react`: 1.61.0

---

## Commercial Rules (Approved Specification)

### Lifetime Plan — $149.99 Once
- Permanent access to original launch library (3,000+ clips)
- 50 weekly downloads or direct publishing operations
- Full Studio editing access
- Optional $30 one-time purchases of monthly content packs

### Monthly Plan — $50/Month
- Access to 1,500+ available reaction videos
- Automatic access to newly released videos while subscription is active
- 100 weekly downloads or direct publishing operations  
- Full Studio editing access
- Loses subscription-only content after cancellation/expiry

### Content Packs — $30 Each
- One-time payment, never auto-renewing
- Each pack = specific monthly release batch
- Permanent unlock of all videos in that batch
- Skipped packs remain locked until purchased
- Does not increase weekly allowance
- Lifetime customers only

### Weekly Usage Rules
- **Lifetime**: 50 allowances/week
- **Monthly**: 100 allowances/week
- Downloads and successful social publications **share** the allowance
- Browsing, previews, editing, saving projects: **FREE** (no allowance)
- Export + publish same output = **1 allowance** (not 2)
- Failed operations must **release** reservation
- Idempotent, transactional usage ledger required

**Weekly Reset:** Timezone/boundary not yet confirmed (open decision)

---

## Phased Implementation Roadmap

### Phase 0: Repository Understanding & Preparation ⏳

**Objective:** Deep inspection, architecture understanding, risk identification

**Tasks:**
1. ✅ Read master implementation prompt
2. ✅ Read all product specification documents
3. ✅ Read all elite skill documents
4. ✅ Inspect package.json, dependencies, Prisma schema
5. ✅ Map directory structure and routing
6. ⏳ Inspect existing services and utilities
7. ⏳ Review environment variables and configuration
8. ⏳ Understand Clerk integration
9. ⏳ Understand Polar integration
10. ⏳ Understand R2 storage integration
11. ⏳ Understand Remotion rendering pipeline
12. ⏳ Identify reusable code vs. code requiring changes
13. ⏳ Create detailed risk register
14. ⏳ Create infrastructure checklist
15. ⏳ Create initial test plan

**Deliverables:**
- Repository understanding report
- Architecture map
- Phase plan with dependencies
- Infrastructure checklist
- Risk register
- Initial test plan

**Gate Criteria:**
- Plan matches approved specification
- Architecture is understood
- Blockers are documented
- Existing functionality is cataloged
- Reusable components identified

---

### Phase 1: Database & Domain Foundation

**Objective:** Implement the correct data model for the approved commercial rules

**Database Changes Required:**

#### New Tables
1. **`emotions`**: id, slug (unique), name, sortOrder, active
2. **`reaction_asset_emotions`**: assetId, emotionId, isPrimary (at most one primary per asset)
3. **`release_batches`**: id, slug (unique), title, status, polarProductId (unique), publishedAt, createdAt, updatedAt
4. **`release_batch_assets`**: batchId, assetId (composite PK)
5. **`commercial_entitlements`**: organizationId, kind (launch_library/subscription_library/content_pack), status, batchId (nullable), provider, providerEventId (unique), periodEndsAt (nullable), purchasedAt, revokedAt
6. **`usage_reservations`**: organizationId, videoId, weekKey, timezone, status (reserved/committed/released), reason, createdAt, updatedAt
7. **`webhook_events`**: provider, eventId (unique), type, payloadHash, processedAt, createdAt

#### Column Changes
1. **`reaction_assets`**: Add `pool` enum (launch/subscriber/batch)
2. **`asset_categories`**: Add `sortOrder`, `active` boolean
3. **`scheduled_posts`**: Ensure `platformPostId`, `postUrl` exist

#### Indexes
- Library list: `(pool, status, publishedAt)`, `(categoryId, status)`
- Entitlements: `(organizationId, kind, status)`
- Usage: `(organizationId, weekKey, status)`
- Jobs: `(status, createdAt)` on render_jobs, `(publishStatus, scheduledFor)` on scheduled_posts

**Services to Build:**
1. **Entitlement Service**: Centralized authorization for library access, batch access, weekly allowance
2. **Usage Ledger Service**: Transactional reservation, commit, release
3. **Webhook Processor**: Idempotent Polar event processing

**Tests:**
- Lifetime user accesses launch content ✓
- Lifetime user blocked from unpurchased pack ✓
- Active subscriber accesses eligible content ✓
- Active subscriber gets new releases automatically ✓
- Expired subscriber loses subscription content ✓
- Cross-user project access blocked ✓

**Gate Criteria:**
- Prisma validates
- Migrations apply safely
- All authorization tests pass
- Existing functionality preserved

---

### Phase 2: Entitlement & Authorization Engine

**Objective:** Centralized server-side entitlement service

**Components:**
1. **EntitlementService**
   - `checkLibraryAccess(orgId, assetId): boolean`
   - `getAccessiblePools(orgId): AssetPool[]`
   - `checkWeeklyAllowance(orgId): { remaining, limit, resetDate }`
   - `getActiveSubscription(orgId)`
   - `getLifetimeEntitlement(orgId)`
   - `getContentPackEntitlements(orgId)`

2. **Authorization Middleware**
   - Protect `/studio` routes
   - Protect `/api/v1/library/:id` endpoints
   - Protect render/export operations
   - Protect publish operations

**Security Rules:**
- Never trust client-side visibility
- Filter all queries by organizationId from Clerk session
- Prevent access through guessed IDs or direct API calls
- Admin operations check PLATFORM_ADMIN_CLERK_USER_IDS

**Tests:**
- Positive: authorized access succeeds
- Negative: unauthorized access fails
- Cross-tenant: cannot access other org's resources
- Direct API: cannot bypass UI restrictions

**Gate Criteria:**
- All authorization tests pass (positive + negative)
- Backend direct access attempts blocked
- No unresolved security issues

---

### Phase 3: Polar Payments Integration

**Objective:** Integrate approved pricing model

**Polar Products to Create:**
1. Lifetime: $149.99 one-time
2. Monthly: $50/month recurring
3. Content Pack Template: $30 one-time per batch

**Integration Requirements:**
- Checkout creation with correct product IDs
- Webhook signature verification (already exists)
- Event deduplication via `webhook_events` table
- Idempotent processing
- Payment records in audit trail
- Subscription synchronization
- Pack purchase processing
- Recovery/reconciliation for delayed events

**Webhook Events to Handle:**
1. `checkout.completed` → Grant initial entitlement
2. `subscription.created` → Create subscription entitlement
3. `subscription.updated` → Update period end date
4. `subscription.canceled` → Mark for expiry at period end
5. `subscription.expired` → Revoke subscription entitlement
6. `order.refunded` → Revoke entitlement
7. `order.created` (content pack) → Grant permanent pack access

**Security:**
- Webhook signature verification
- Never grant from redirect alone
- Handle out-of-order events
- Idempotent event processing
- Server-side secrets only

**Tests:**
- Successful purchase grants access
- Failed/canceled purchase doesn't grant access
- Webhook replay doesn't duplicate entitlement
- Refund revokes access permanently
- Subscription renewal extends period
- Subscription expiry revokes access

**Gate Criteria:**
- All payment scenarios pass
- Entitlement state correct after webhook processing
- Pricing page shows only approved products
- Legacy plans hidden/removed

---

### Phase 4: Reaction Video Library

**Objective:** Database-backed library with proper entitlement filtering

**Features:**
1. **Library List**
   - Pagination (cursor-based, limit 24-48)
   - Search by title/description
   - Category filter
   - Emotion filter
   - Tag filter
   - Entitlement indicators (locked/available/owned)
   - Release batch information
   - Duration, aspect ratio, preview thumbnail

2. **Asset Detail**
   - Full metadata display
   - Preview playback (2-second preview file)
   - Category, emotions, tags
   - License information
   - "Open in Studio" button (entitlement-gated)

3. **Server-Side Security**
   - Never expose storage keys in list response
   - Signed URLs for preview playback
   - Entitlement check before serving original
   - Paginated queries with proper indexes

**API Endpoints:**
- `GET /api/v1/library` - List with filters
- `GET /api/v1/library/:id` - Detail view
- `GET /api/v1/library/:id/preview` - Signed preview URL
- `POST /api/v1/library/:id/open-studio` - Create/open project

**Tests:**
- Pagination works correctly
- Search returns relevant results
- Filters work correctly
- Response doesn't contain storage keys
- Archived assets not in list
- Entitlement badges correct

**Gate Criteria:**
- All search/filter/pagination tests pass
- Performance acceptable with 1000+ assets
- Security review passed
- Preview playback works

---

### Phase 5: Admin Content Management

**Objective:** Admin-only tools for uploading and managing reaction clips

**Features:**
1. **Upload Workflow**
   - Upload original MP4
   - Auto-generate or upload 2-second preview
   - Set title, description
   - Assign category
   - Assign emotions (primary + secondary)
   - Assign tags
   - Set pool (launch/subscriber)
   - Assign to release batch (if pool=batch)
   - Set license information
   - Draft/publish toggle

2. **Batch Management**
   - Create release batch
   - Set batch title, slug
   - Assign videos to batch
   - Create Polar product for batch ($30)
   - Publish batch
   - View batch contents

3. **Asset Management**
   - Edit metadata
   - Change category/emotions/tags
   - Reassign batch
   - Archive (hide without deleting)
   - Publish/unpublish

4. **Bulk Operations**
   - Bulk upload with CSV metadata
   - Bulk category assignment
   - Bulk batch assignment
   - Progress tracking

**Authorization:**
- PLATFORM_ADMIN_CLERK_USER_IDS only
- Non-admins get 403 on admin routes

**Admin Routes:**
- `/admin/library` - Asset list
- `/admin/library/upload` - Upload form
- `/admin/library/:id/edit` - Edit asset
- `/admin/batches` - Batch management
- `/admin/batches/:id` - Batch detail

**Tests:**
- Admin can complete upload-to-publish workflow
- Non-admin cannot access admin operations
- Asset metadata persists correctly
- Batch relationships correct
- Draft assets not visible publicly
- Published assets visible to entitled users

**Gate Criteria:**
- Upload workflow complete
- Authorization enforced
- Metadata and relationships correct
- Bulk upload works for 50+ videos

---

### Phase 6: Studio Editor (Multi-layer)

**Objective:** Full-featured text overlay editor

**Features:**

1. **Multi-layer Text**
   - Add/remove up to 20 text layers
   - Layer list with reordering
   - Layer visibility toggle
   - Layer duplication

2. **Text Styling** (per layer)
   - Font family
   - Font size
   - Font weight
   - Italic toggle
   - Text color
   - Alignment (left/center/right)
   - Background color
   - Shadow

3. **Positioning & Timing**
   - Drag to position
   - Resize handles
   - X/Y coordinates (0-1 normalized)
   - Width/height
   - Start time (ms)
   - End time (ms)
   - Duration display

4. **Text Animations**
   - Fade in/out
   - Slide in (direction)
   - Zoom in/out
   - Bounce
   - Animation duration/easing

5. **Captions**
   - Caption text
   - Caption styling
   - Caption timing
   - Caption animation
   - Auto-sync with audio (future)

6. **Preview**
   - Real-time preview in Remotion Player
   - Play/pause/scrub timeline
   - Preview matches export exactly
   - Preview scale matches composition

7. **Project Persistence**
   - Auto-save
   - Save/reopen
   - Project history
   - Schema version 2
   - Undo/redo (future)

**Data Model:**
```typescript
// VideoProject.document (schema v2)
{
  schemaVersion: 2,
  sourceAssetId: string,
  aspectRatio: "9:16",
  width: 1080,
  height: 1920,
  durationMs: number,
  layers: [
    {
      id: string,
      type: "text",
      text: string,
      position: { x: number, y: number }, // 0-1 normalized
      size: { width: number, height: number },
      startMs: number,
      endMs: number,
      style: {
        fontFamily: string,
        fontSize: number,
        fontWeight: number,
        italic: boolean,
        color: string,
        align: "left" | "center" | "right",
        backgroundColor?: string,
        shadow?: { ... }
      },
      animation?: {
        type: "fadeIn" | "slideIn" | "zoom" | ...,
        duration: number,
        easing: string
      }
    }
  ],
  captions?: {
    text: string,
    startMs: number,
    endMs: number,
    style: { ... }
  }[]
}
```

**Remotion Composition:**
- Update `ReactionOverlay` to render multiple layers
- Support timing (layer visibility based on currentFrame)
- Support animations
- Support captions
- Exact preview/export parity

**Tests:**
- Two layers with different times render correctly
- Layer positions match within 2% tolerance
- Reload preserves all layer data
- Cross-user access blocked
- Preview matches final export
- Animations render correctly

**Gate Criteria:**
- Multi-layer editing works end-to-end
- Timing and positioning survive reload
- Preview/export parity verified
- Regression tests pass

---

### Phase 7: Rendering, Export & Download

**Objective:** Background rendering with proper quota management

**Architecture:**

1. **Render Worker** (separate process)
   - Long-lived Node.js process
   - BullMQ or similar queue
   - Remotion bundler + renderer
   - Independent of web server lifecycle
   - Handles job retries
   - Updates job status in DB

2. **Export Flow**
   ```
   User clicks Export
   → Validate entitlement
   → Check weekly allowance
   → Reserve allowance atomically (UsageReservation: status=reserved)
   → Create Video + RenderJob + link reservation
   → Enqueue job (202 response to user)
   → Worker processes job
   → Success: Store output in R2 → Commit reservation (status=committed)
   → Failure: Retry OR fail → Release reservation (status=released)
   → User polls status → Downloads via signed URL
   ```

3. **Quota Lifecycle**
   - **Reserve**: Atomic insert into `usage_reservations`
   - **Commit**: After successful render + storage
   - **Release**: After eligible failures or cancellation
   - **Idempotent**: Same outputId = same reservation
   - **Week Key**: Calculate from timezone (default UTC until decided)

4. **Worker Implementation**
   - Runs outside Next.js process
   - Polls/subscribes to render queue
   - Downloads source from R2
   - Bundles Remotion composition
   - Renders video with Remotion renderer
   - Uploads to R2
   - Updates job status
   - Handles timeouts (30min max)
   - Logs progress

5. **Job Status**
   - `queued` → `rendering` → `completed` or `failed`
   - `errorMessage` stored on failure
   - Stuck jobs (rendering > 1 hour) can be retried

6. **Output Storage**
   - Cloudflare R2 bucket
   - Path: `exports/{orgId}/{videoId}.mp4`
   - Signed URL for download (expires 1 hour)
   - Retention policy (90 days? TBD)

**API Endpoints:**
- `POST /api/v1/studio/:projectId/export` - Enqueue render
- `GET /api/v1/studio/exports/:videoId/status` - Poll status
- `GET /api/v1/studio/exports/:videoId/download` - Get signed URL

**Tests:**
- Rendering works end-to-end
- Failed job doesn't consume allowance
- Retries are idempotent
- Outputs are secure (signed URLs)
- Concurrent usage reservations work correctly
- Worker survives restarts
- Stuck jobs can be recovered

**Gate Criteria:**
- Rendering works end-to-end
- Export handler returns 202 immediately
- Worker process runs independently
- Quota management correct
- Output matches preview
- Security verified

---

### Phase 8: Social Connections & Publishing

**Objective:** TikTok and Instagram direct publishing with official APIs

**TikTok Integration:**

1. **OAuth Flow**
   - Redirect to TikTok authorization
   - Callback receives code
   - Exchange for access token
   - Store encrypted token
   - Refresh token support
   - Expiry tracking

2. **Publishing**
   - API: Content Posting API
   - Method: `PULL_FROM_URL` (requires public, non-redirecting URL)
   - Requirements:
     - Verified domain (Cloudflare R2 public bucket or custom domain)
     - Direct MP4 URL (no redirects)
     - Valid format, size, duration
   - Privacy: `SELF_ONLY` for unaudited apps, `PUBLIC_TO_EVERYONE` after review

3. **Status Tracking**
   - Create `ScheduledPost` with `publishStatus: pending`
   - Call TikTok API
   - Store `platformPostId` only if API returns `publish_id`
   - Poll status (async processing)
   - Store final `postUrl` from TikTok
   - On failure: Store error, release allowance if reserved

**Instagram Integration:**

1. **OAuth Flow**
   - Similar to TikTok
   - Instagram Graph API
   - User-scoped access token
   - 60-day token expiry

2. **Publishing (2-step)**
   - Step 1: Create media container
   - Step 2: Publish container
   - Both steps must succeed
   - Store `platformPostId` as Instagram media ID
   - Store `postUrl` as Instagram post URL

3. **Requirements**
   - Video format: MP4
   - Aspect ratio: 1:1, 4:5, 9:16
   - Duration: 3-60 seconds
   - File size: < 100MB
   - Caption: < 2200 chars

**Publishing Flow:**
```
User clicks "Publish to TikTok"
→ Check entitlement + allowance
→ Check output exists in R2
→ Check connected account exists + valid token
→ Reserve allowance (if not already reserved for this output)
→ Create ScheduledPost (publishStatus: pending)
→ Call platform API
→ Platform returns publish_id: Commit allowance, store platformPostId
→ Platform fails: Release allowance if first failure, log error
→ Cron polls pending posts for status updates
```

**Shared Allowance with Export:**
- If output already has committed reservation: Don't reserve again
- If export succeeded but publish is first action: Reserve + commit on success
- Same `videoId` = same `UsageReservation` row

**Token Management:**
- Encrypt tokens in DB (use `ENCRYPTION_SECRET`)
- Never send tokens to client
- Refresh before expiry (TikTok: 24h, Instagram: 60d)
- Handle revoked tokens gracefully
- Reconnect flow for expired tokens

**Error Handling:**
- Network errors: Retry with backoff
- Rate limits: Respect platform limits
- Validation errors: Don't retry, show to user
- Quota errors: Release reservation
- Token expiry: Prompt reconnect

**Tests:**
- OAuth flow stores encrypted token
- Tokens never exposed to browser
- Publishing success commits allowance once
- Publishing failure releases allowance
- Platform format validation works
- Retry doesn't duplicate post
- Export + publish = 1 allowance
- Failed publish doesn't permanently consume allowance

**Gate Criteria:**
- Supported connection/publishing flows work
- Tokens protected
- Platform failures handled gracefully
- Quota shared correctly with export
- Real post IDs stored (not fake URLs)
- TikTok/Instagram API limitations documented

---

### Phase 9: User Dashboard & Account Management

**Objective:** Authoritative server-side data display

**Dashboard Components:**

1. **Plan Overview**
   - Current plan (Lifetime/Monthly/None)
   - Payment status
   - Subscription period (if Monthly)
   - Renewal date
   - Lifetime purchase date

2. **Library Access**
   - Launch library access (Lifetime only)
   - Subscriber library access (Monthly active)
   - Purchased content packs list
   - Pack purchase dates
   - Locked packs available for purchase

3. **Weekly Allowance**
   - Current week remaining
   - Total limit (50 or 100)
   - Reset date/time
   - Usage history (this week)
   - Previous weeks summary

4. **Projects & Exports**
   - Saved Studio projects
   - Completed exports
   - Export status (queued/rendering/completed/failed)
   - Download buttons
   - Re-export option

5. **Connected Accounts**
   - TikTok account(s)
   - Instagram account(s)
   - Connection status
   - Disconnect option
   - Reconnect if expired

6. **Publishing History**
   - Scheduled posts
   - Published posts
   - Post URLs
   - Platform metrics (views, likes) if synced
   - Failed publishes

7. **Account Settings**
   - Export workspace data
   - Delete workspace
   - Manage subscription (if Monthly)
   - Purchase history

**Error States:**
- Expired subscription
- Failed payment
- Exhausted allowance
- Failed render
- Failed publish
- Disconnected social account

**Data Sources:**
- Plan: `commercial_entitlements` + Polar subscription status
- Allowance: `usage_reservations` aggregate by weekKey
- Projects: `video_projects`
- Exports: `videos` + `render_jobs`
- Social: `social_accounts` + `scheduled_posts`

**Tests:**
- Dashboard matches database for every plan type
- Lifetime customer sees correct allowance (50)
- Monthly customer sees correct allowance (100)
- Purchased packs shown correctly
- Allowance resets at correct time
- Failed renders don't count against allowance
- Export + publish counts as 1

**Gate Criteria:**
- Dashboard accurate for all plan types
- Real-time allowance calculation correct
- Error states handled gracefully
- No invented data displayed

---

### Phase 10: Security, Reliability & Performance

**Objective:** Production-grade security and performance

**Security Checklist:**

1. **Authentication & Authorization**
   - ✓ Clerk identity verification
   - ✓ Role enforcement (admin allowlist)
   - ✓ Ownership checks on all resources
   - ✓ Organization-scoped queries
   - ✓ Prevent IDOR attacks

2. **Asset Authorization**
   - ✓ Library entitlement checks
   - ✓ Signed URLs for media
   - ✓ Token protection (encrypted + server-only)

3. **Payment Security**
   - ✓ Polar webhook signature verification
   - ✓ Idempotent event processing
   - ✓ No client-side entitlement grants

4. **Quota Race Conditions**
   - ✓ Atomic reservation inserts
   - ✓ Unique constraints on reservations
   - ✓ Transactional commit/release

5. **Input Validation**
   - ✓ Zod schemas on all inputs
   - ✓ File type validation
   - ✓ File size limits
   - ✓ Sanitize user content

6. **Data Protection**
   - ✓ No secrets in source control
   - ✓ Encrypted social tokens
   - ✓ Signed media URLs
   - ✓ SQL injection prevention (Prisma)

7. **Rate Limiting**
   - Render queue limit
   - API rate limits
   - Upload size limits
   - Webhook retry limits

8. **Audit Logging**
   - Admin actions logged
   - Payment events logged
   - Entitlement changes logged
   - Failed auth attempts logged

**Performance Checklist:**

1. **Database**
   - Proper indexes on all query patterns
   - Pagination for lists
   - Connection pooling
   - Query optimization
   - Avoid N+1 queries

2. **Media Delivery**
   - CDN for R2 (Cloudflare)
   - Signed URLs with cache headers
   - Preview files for browsing
   - Progressive video loading

3. **Rendering**
   - Background workers
   - Queue concurrency limits
   - Timeout handling
   - Worker scaling strategy

4. **Caching**
   - Library list caching
   - Category/tag/emotion caching
   - Entitlement caching (with invalidation)
   - API response caching

5. **Frontend**
   - Lazy loading
   - Optimized images
   - Code splitting
   - Minimal client JS

**Reliability Checklist:**

1. **Worker Management**
   - Process monitoring
   - Auto-restart on crash
   - Job retry logic
   - Dead letter queue
   - Stuck job detection

2. **Error Handling**
   - Graceful degradation
   - User-friendly error messages
   - Detailed server logs
   - Error alerting

3. **Monitoring**
   - Application metrics
   - Database metrics
   - Queue metrics
   - Error rates
   - Performance metrics

4. **Backups**
   - Database backups (Neon handles)
   - R2 bucket versioning
   - Export retention policy

**Load Testing:**
- Concurrent checkouts
- Concurrent webhook delivery
- Concurrent quota reservations
- Concurrent renders
- Large catalog browsing

**Gate Criteria:**
- Critical security findings resolved
- Performance acceptable under load
- Monitoring in place
- Error handling verified
- Worker reliability confirmed

---

### Phase 11: End-to-End Verification

**Objective:** Realistic workflow testing

**Test Scenarios:**

#### 1. Lifetime Customer Journey
```
1. Sign up with Clerk
2. Navigate to Pricing
3. Purchase Lifetime $149.99 via Polar
4. Webhook grants launch_library entitlement
5. Browse launch library (3000+ clips)
6. Open clip in Studio
7. Add 3 text layers with timing
8. Save project
9. Export (reserves 1/50 allowance)
10. Download MP4
11. Connect TikTok account
12. Publish same MP4 to TikTok (no additional allowance)
13. Verify usage: 1/50 used
14. Navigate to new release batch
15. See "locked" badge
16. Purchase content pack $30
17. Webhook grants content_pack entitlement for that batch
18. Reload library
19. Batch now accessible
20. Week ends (simulate)
21. Allowance resets to 50/50
22. Months later, subscription-only content still locked
23. Purchased pack content still accessible
```

#### 2. Monthly Subscriber Journey
```
1. Sign up with Clerk
2. Purchase Monthly $50 via Polar
3. Webhook grants subscription_library entitlement
4. Browse subscriber library (1500+ clips)
5. Admin publishes new batch (200 clips)
6. Subscriber automatically sees new batch
7. Open clip, edit, export, publish
8. Verify usage: 1/100 used
9. Export 50 more videos over 3 days
10. Verify usage: 51/100 used
11. Subscription period ends
12. Polar sends subscription.expired event
13. Webhook revokes subscription_library entitlement
14. Subscriber library now locked
15. Previously exported files remain in Exports
16. Purchased packs (if any) remain accessible
```

#### 3. Quota Enforcement
```
1. Lifetime user (50/week allowance)
2. Export 50 videos successfully
3. 51st export attempt → Rejected "Weekly allowance exceeded"
4. Week resets
5. Allowance restores to 50/50
```

#### 4. Shared Allowance (Export + Publish)
```
1. Export video A → Reserves 1, Commits 1 (49 remaining)
2. Publish video A to TikTok → Uses same reservation (49 remaining)
3. Export video B → Reserves 1, Commits 1 (48 remaining)
4. Publish video C (not exported) → Reserves 1, Publishes, Commits 1 (47 remaining)
```

#### 5. Failed Operations
```
1. Export video → Rendering starts
2. Worker crashes
3. Job stuck in "rendering" for 1 hour
4. Cleanup job marks as "failed"
5. Reservation released → Allowance restored
6. User retries export → Succeeds
```

#### 6. Admin Workflow
```
1. Admin logs in (PLATFORM_ADMIN_CLERK_USER_IDS)
2. Navigate to /admin/library
3. Click "Upload"
4. Upload MP4, generate preview
5. Set title, description, category, emotions, tags
6. Assign to new release batch "December 2024"
7. Create Polar product for batch ($30)
8. Save as draft
9. Verify not visible to customers
10. Publish batch
11. Monthly subscribers immediately see clips
12. Lifetime customers see "locked" + purchase option
```

#### 7. Social Publishing
```
1. Connect TikTok account (OAuth)
2. Token encrypted in DB
3. Export video
4. Click "Publish to TikTok"
5. Select account
6. Set caption
7. API called with PULL_FROM_URL
8. TikTok returns publish_id
9. ScheduledPost created with platformPostId
10. Cron polls for status
11. Post published → postUrl stored
12. Allowance committed (if first action)
```

#### 8. Concurrent Usage
```
1. User opens 5 browser tabs
2. All 5 click "Export" on different videos simultaneously
3. Only 5 reservations created (atomic)
4. All 5 render successfully
5. All 5 allowances committed
6. Remaining: 45/50
```

**Gate Criteria:**
- All acceptance criteria pass
- No unexpected behaviors
- Performance acceptable
- Error handling works
- Blockers documented (not hidden)

---

## Risk Register

### High Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Shipping wrong pricing ($49/$89/$199 instead of $149.99/$50/$30) | Business model failure | Phase 1: Replace pricing immediately |
| Double-charging allowance (export + publish = 2 instead of 1) | Customer dissatisfaction | Phase 7: Shared reservation by videoId |
| In-process worker dying on restart | Lost render jobs | Phase 7: Durable worker process |
| TikTok PULL_FROM_URL requires verified domain | Publishing fails | Phase 8: Verify R2 public URL or custom domain |
| Weekly reset timezone undefined | Allowance resets at wrong time | Confirm with product owner, default UTC |
| Performance with 10,000+ assets | Slow library browsing | Phase 4: Proper indexes, pagination, caching |

### Medium Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Webhook replay creates duplicate entitlements | Data integrity | Phase 3: Idempotent processing with webhook_events |
| Multi-layer export doesn't match preview | User confusion | Phase 6: Strict preview/export parity testing |
| Social token expiry during publish | Failed posts | Phase 8: Pre-flight token refresh |
| Render timeout on complex projects | Failed exports | Phase 7: 30min timeout, retry logic |

### Low Risks

| Risk | Impact | Mitigation |
|------|--------|------------|
| Admin bulk upload UX | Slower content ingestion | Phase 5: CSV upload with progress bar |
| Analytics sync not implemented | No real metrics | Phase 11: Document as future feature |

---

## Open Decisions & Assumptions

### Decisions Required

1. **Weekly Reset Timezone**
   - Current: Undefined
   - Options: UTC, US Eastern, User's timezone, Configurable
   - Recommendation: UTC for consistency
   - Decision Needed: Product owner approval

2. **Preview File Generation**
   - Current: Manual upload in admin
   - Options: Auto-generate 2s clip, Upload separately
   - Recommendation: Auto-generate with FFmpeg
   - Decision Needed: Technical feasibility test

3. **Repeated Download of Same Export**
   - Current: Undefined
   - Options: Free, Consumes allowance, Limited to N times
   - Recommendation: Free (already paid at export)
   - Decision Needed: Product owner approval

4. **Content Pack Availability Period**
   - Current: Undefined
   - Options: Forever available, 90 days, Remove after expiry
   - Recommendation: Keep available indefinitely
   - Decision Needed: Product owner approval

5. **Render Job Retention**
   - Current: Undefined
   - Options: 90 days, 1 year, Forever
   - Recommendation: 90 days for exports
   - Decision Needed: Operations/cost analysis

### Confirmed Assumptions

1. ✓ Clerk is the only authentication system
2. ✓ Polar is the only payment provider
3. ✓ Cloudflare R2 is the storage provider
4. ✓ Remotion is the renderer
5. ✓ YouTube publishing is explicitly not included
6. ✓ Group calls are not in scope
7. ✓ VolumeReel API is not in scope

---

## Infrastructure Checklist

### Required Environment Variables

```bash
# Already Configured
DATABASE_URL=
DIRECT_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
R2_ENDPOINT=

# Need to Verify/Update
POLAR_ACCESS_TOKEN=
POLAR_WEBHOOK_SECRET=
POLAR_ENVIRONMENT=sandbox|production
POLAR_LIFETIME_PRODUCT_ID=
POLAR_MONTHLY_PRODUCT_ID=
PLATFORM_ADMIN_CLERK_USER_IDS=

# Need to Configure per Batch
POLAR_BATCH_<slug>_PRODUCT_ID=

# Social (Phase 8)
TIKTOK_CLIENT_KEY=
TIKTOK_CLIENT_SECRET=
TIKTOK_PRIVACY_LEVEL=SELF_ONLY
INSTAGRAM_CLIENT_ID=
INSTAGRAM_CLIENT_SECRET=

# Encryption
ENCRYPTION_SECRET= (already exists)

# Worker
RENDER_QUEUE_CONCURRENCY=2
RENDER_TIMEOUT_MS=1800000
```

### Database Migrations
- [ ] Create emotions table
- [ ] Create reaction_asset_emotions join table
- [ ] Create release_batches table
- [ ] Create release_batch_assets join table
- [ ] Update reaction_assets: add pool column
- [ ] Update asset_categories: add sortOrder, active
- [ ] Create commercial_entitlements table
- [ ] Create usage_reservations table
- [ ] Create webhook_events table
- [ ] Add indexes
- [ ] Migrate existing data (if any)

### Cloudflare R2
- [ ] Verify bucket exists
- [ ] Configure CORS for preview playback
- [ ] Verify signed URL generation
- [ ] Configure public access for TikTok PULL_FROM_URL (or custom domain)
- [ ] Set retention/lifecycle policies

### Polar
- [ ] Create Lifetime product ($149.99)
- [ ] Create Monthly subscription product ($50)
- [ ] Create Content Pack product template ($30)
- [ ] Configure webhook endpoint
- [ ] Test webhook signature verification
- [ ] Test sandbox payments

### Social Platforms
- [ ] TikTok Developer App
  - [ ] Register app
  - [ ] Request Content Posting API access
  - [ ] Verify domain for PULL_FROM_URL
  - [ ] Configure OAuth redirect
- [ ] Instagram/Facebook App
  - [ ] Register app
  - [ ] Request Instagram Graph API permissions
  - [ ] Configure OAuth redirect
  - [ ] Test media container creation

### Worker Deployment
- [ ] Decide: Separate server vs. serverless vs. container
- [ ] Set up queue (BullMQ + Redis or similar)
- [ ] Configure process manager (PM2, systemd, Docker)
- [ ] Set up monitoring
- [ ] Configure auto-restart
- [ ] Test worker under load

### Monitoring
- [ ] Application metrics (Datadog/Sentry already configured)
- [ ] Database query performance
- [ ] Queue depth and processing time
- [ ] Error rates and types
- [ ] API response times
- [ ] Render job success/failure rates
- [ ] Social publishing success/failure rates

---

## Testing Strategy

### Unit Tests
- Entitlement service logic
- Usage ledger calculations
- Webhook processors
- Project document validation
- Authorization middleware

### Integration Tests
- Database transactions
- Polar webhook flow
- Worker job processing
- R2 file operations
- Prisma queries

### Authorization Tests
- Positive: Authorized users succeed
- Negative: Unauthorized users blocked
- Cross-tenant: Cannot access other org resources
- Admin: Only admins access admin routes
- IDOR: Cannot guess IDs to access resources

### End-to-End Tests
- Lifetime customer journey
- Monthly subscriber journey
- Quota enforcement
- Shared allowance (export + publish)
- Failed operations recovery
- Admin workflow
- Social publishing

### Performance Tests
- Library browsing with 10,000 assets
- Concurrent checkouts
- Concurrent webhook delivery
- Concurrent renders
- Concurrent quota reservations

### Security Tests
- SQL injection attempts
- IDOR attempts
- CSRF protection
- XSS prevention
- Webhook signature bypass attempts
- Token exposure checks

---

## Success Metrics

### Phase Completion
- Phase 0: ✅ Repository understood, plan approved
- Phase 1-11: Measured by gate criteria

### Production Readiness
- [ ] All acceptance criteria pass
- [ ] Security audit clear
- [ ] Performance targets met
- [ ] Monitoring configured
- [ ] Backup strategy confirmed
- [ ] Rollback plan documented
- [ ] Support documentation complete

### Business Metrics
- Correct pricing ($149.99/$50/$30)
- Correct allowances (50/100 weekly)
- Shared export+publish allowance
- Zero double-charges
- Zero unauthorized access
- 99%+ webhook processing success
- 95%+ render success rate

---

## Next Steps (Post-Phase 0)

### Immediate Actions
1. **Review this plan** with stakeholders
2. **Confirm open decisions** (weekly reset timezone, preview generation, etc.)
3. **Verify infrastructure access** (Polar products, TikTok/Instagram apps)
4. **Create Phase 1 branch** in git
5. **Begin Phase 1** database implementation

### Before Each Phase
1. Re-read relevant specification documents
2. Review previous phase outcomes
3. Check dependencies are ready
4. Identify existing functionality to preserve
5. Write implementation plan
6. Define tests that prove completion

### After Each Phase
1. Run all tests
2. Run TypeScript/lint checks
3. Verify acceptance criteria
4. Document known issues
5. Create phase report
6. **Stop and wait for approval** before continuing

---

## Appendix

### Key Files to Preserve
- `src/app/api/auth/` - Clerk integration
- `src/lib/r2.ts` - R2 signed URLs
- `src/lib/remotion/` - Remotion compositions
- `prisma/schema.prisma` - Extend, don't replace
- `src/lib/schemas/projectDocument.ts` - Extend to v2

### Key Files to Change
- `src/lib/planCatalog.ts` - Replace pricing
- `src/app/pricing/` - Update pricing page
- `src/lib/services/billing.ts` - Replace credit system
- `src/app/studio/` - Multi-layer UI
- `src/lib/workers/render.ts` - Extract to separate process

### Documentation References
- Master Prompt: `reaction-video-saas-master-implementation-prompt.md`
- Spec Docs: `docs/product-specification/*.md`
- Elite Skills: `.agents/skills/*/SKILL.md`
- Prisma Schema: `prisma/schema.prisma`
- Package: `package.json`

---

## Phase 0 Report

**Status:** ✅ Complete

**What was done:**
1. ✅ Read master implementation prompt
2. ✅ Read all 17 product specification documents
3. ✅ Read elite SaaS engineering skills
4. ✅ Read elite architecture skills
5. ✅ Read elite UI/UX skills
6. ✅ Inspected package.json and dependencies
7. ✅ Inspected Prisma schema
8. ✅ Mapped directory structure
9. ✅ Reviewed existing routes and pages
10. ✅ Created comprehensive implementation plan

**Key Findings:**
- Working: Clerk, R2, basic catalog, Studio (1 layer), Remotion, Polar webhooks
- Critical gaps: Wrong pricing, no weekly allowance, no multi-layer, in-process worker
- Risk: Shipping current pricing would contradict business model
- Risk: Double-charging allowance would violate approved rules
- Risk: In-process worker dies on restart

**Architecture Understanding:**
- Next.js 16.4.3 App Router with React 19
- Prisma 6.4.1 with Neon PostgreSQL
- Clerk 7 for auth, Polar for payments
- R2 for storage, Remotion for rendering
- Existing multi-tenant structure (Organization)
- Existing authorization patterns to extend

**Repository Map:**
- `/src/app` - Next.js App Router pages
- `/src/lib/services` - Business logic
- `/src/lib/schemas` - Zod validation
- `/src/lib/remotion` - Video compositions
- `/prisma` - Database schema and migrations
- `/tests` - Test suite (comprehensive)
- `/.agents/skills` - Elite skill documentation

**Recommendations:**
1. Begin Phase 1 (Database & Domain Foundation) immediately
2. Priority: Replace pricing before any customer can purchase wrong plan
3. Priority: Implement usage ledger before library scale increases
4. Confirm weekly reset timezone decision
5. Verify TikTok domain requirements for PULL_FROM_URL

**Blockers:** None identified

**Ready for Phase 1:** ✅ Yes

---

**Next Action:** Await approval to proceed to Phase 1 — Database & Domain Foundation

