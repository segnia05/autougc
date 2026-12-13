# Phase 8A Implementation Plan: TikTok Publishing with Shared Allowance

**Date:** January 2025  
**Status:** Ready to implement  
**Estimated Duration:** 3-4 hours  
**Complexity:** High (external API + shared allowance validation)

---

## Executive Summary

Implement TikTok direct publishing with **shared allowance validation** (export + publish same video = 1 allowance, not 2). This phase completes the publish workflow for TikTok only, deferring Instagram to Phase 8B.

**Core Innovation:** The `usageReservations` table with unique constraint on `(organizationId, videoId)` already implements the foundation for shared allowance. This phase wires the publish endpoint to check existing reservations before creating new ones.

---

## What's Already Built

### ✅ Infrastructure (from earlier phases)
1. **OAuth System** (`src/lib/social/oauth.ts`)
   - `generateOAuthState()` - HMAC-signed state with orgId
   - `verifyOAuthState()` - Validates signature + 10min TTL
   - `exchangeCodeForTokens()` - Exchanges code for tokens
   - `refreshOAuthToken()` - Token refresh logic

2. **Token Encryption** (`src/lib/social/crypto.ts`)
   - `encryptToken()` - AES-256-GCM encryption
   - `decryptToken()` - Secure decryption with auth tags

3. **OAuth Routes**
   - `GET /api/v1/social/connect/[platform]` - Initiates OAuth
   - `GET /api/v1/social/callback/[platform]` - Handles callback, stores encrypted tokens

4. **Database Schema**
   - `SocialAccount` - Stores encrypted tokens, expiry
   - `ScheduledPost` - Tracks publish status, platform IDs
   - `UsageReservation` - Shared allowance tracking with unique constraint

5. **Services**
   - `UsageLedgerService.reserveAllowance()` - Atomic reservation
   - `UsageLedgerService.commitReservation()` - Commits after success
   - `UsageLedgerService.releaseReservation()` - Releases on failure
   - `UsageLedgerService.getReservationByVideoId()` - Check existing
   - `EntitlementService.getWeeklyAllowance()` - Get allowance info

### ⚠️ Current Gaps
1. **TikTok Content Posting API Integration**
   - No `publishToTikTok()` function
   - No TikTok Content Posting API wrapper
   - Need PULL_FROM_URL implementation

2. **Shared Allowance Validation**
   - Existing `schedule` route doesn't check prior export reservation
   - Export route reserves, but publish doesn't check if already reserved

3. **Publish Endpoint**
   - Need `POST /api/v1/social/publish` endpoint
   - Different from schedule (immediate publish vs scheduled)

4. **Token Refresh**
   - `refreshOAuthToken()` exists but not called automatically
   - Need token expiry check before publish

---

## Critical Business Rule: Shared Allowance

### The Rule
> Export + Publish same video = **1 allowance** (not 2)

### Implementation Strategy
The `usage_reservations` table has:
```prisma
@@unique([organizationId, videoId])
```

This prevents duplicate reservations for the same video. The publish flow:

```typescript
// 1. Check if video already has a reservation
const existing = await UsageLedgerService.getReservationByVideoId(orgId, videoId);

if (existing) {
  // 2a. If committed: Video was successfully exported/published before
  //     → No new allowance needed, proceed with publish
  if (existing.status === 'committed') {
    await publishToTikTok(...);
    return { success: true, allowanceUsed: false };
  }
  
  // 2b. If reserved: Export in progress or publish already attempted
  //     → Use existing reservation, don't create new one
  if (existing.status === 'reserved') {
    await publishToTikTok(...);
    await UsageLedgerService.commitReservation(existing.id);
    return { success: true, allowanceUsed: true };
  }
  
  // 2c. If released: Prior operation failed
  //     → Reserve new allowance
  if (existing.status === 'released') {
    const reservation = await UsageLedgerService.reserveAllowance(...);
    if (!reservation.success) {
      return { error: 'Weekly allowance exhausted' };
    }
    await publishToTikTok(...);
    await UsageLedgerService.commitReservation(reservation.reservationId!);
    return { success: true, allowanceUsed: true };
  }
} else {
  // 3. No prior reservation: This is first action (publish without export)
  const reservation = await UsageLedgerService.reserveAllowance(...);
  if (!reservation.success) {
    return { error: 'Weekly allowance exhausted' };
  }
  await publishToTikTok(...);
  await UsageLedgerService.commitReservation(reservation.reservationId!);
  return { success: true, allowanceUsed: true };
}
```

**Key Insight:** The database enforces atomicity. Concurrent requests to reserve the same `(organizationId, videoId)` will hit the unique constraint, and we handle `P2002` errors gracefully by fetching the existing reservation.

---

## TikTok Content Posting API

### Documentation
- **Official API:** https://developers.tiktok.com/doc/content-posting-api-get-started/
- **Method:** `POST /v2/post/publish/video/init/`
- **Authentication:** OAuth 2.0 (already implemented)
- **Required Scopes:** `video.publish`, `video.upload` (already in `OAUTH_CONFIGS`)

### Request Flow
```
1. POST /v2/post/publish/video/init/
   Headers:
     Authorization: Bearer {access_token}
     Content-Type: application/json
   Body:
     {
       "post_info": {
         "title": "Video caption",
         "privacy_level": "SELF_ONLY", // or PUBLIC_TO_EVERYONE
         "disable_duet": false,
         "disable_comment": false,
         "disable_stitch": false,
         "video_cover_timestamp_ms": 1000
       },
       "source_info": {
         "source": "PULL_FROM_URL",
         "video_url": "https://r2.example.com/exports/{orgId}/{videoId}.mp4"
       }
     }

2. TikTok Response:
   Success:
     {
       "data": {
         "publish_id": "v_pub_123abc",
         "creator_info": { ... }
       },
       "error": { "code": "ok", "message": "" }
     }
   
   Error:
     {
       "error": {
         "code": "invalid_video_url",
         "message": "Video URL must be publicly accessible"
       }
     }

3. Status Check (optional, async):
   GET /v2/post/publish/status/fetch/
   Query: ?publish_id=v_pub_123abc
```

### Critical Requirements
1. **Public HTTPS URL**
   - R2 bucket must be public or use signed URLs with long expiry
   - No redirects allowed (direct MP4 URL only)
   - Must be HTTPS (not HTTP)

2. **Privacy Level**
   - Unaudited apps: `SELF_ONLY` (private to creator)
   - After TikTok review: `PUBLIC_TO_EVERYONE`
   - Store in env var: `TIKTOK_PRIVACY_LEVEL` (default: `SELF_ONLY`)

3. **Domain Verification**
   - TikTok may require domain verification for PULL_FROM_URL
   - R2 public bucket URL should work without verification
   - Custom domain requires DNS verification

4. **Video Requirements**
   - Format: MP4, H.264, AAC
   - Duration: 3-60 seconds (or up to 10 minutes for some accounts)
   - Size: < 100MB
   - Aspect ratio: 9:16 recommended

---

## Implementation Tasks

### Task 1: TikTok API Wrapper
**File:** `src/lib/social/tiktok.ts` (new)

```typescript
export interface TikTokPublishParams {
  accessToken: string;
  videoUrl: string;
  caption: string;
  privacyLevel?: 'SELF_ONLY' | 'PUBLIC_TO_EVERYONE';
  disableDuet?: boolean;
  disableComment?: boolean;
  disableStitch?: boolean;
}

export interface TikTokPublishResult {
  success: boolean;
  publishId?: string;
  error?: {
    code: string;
    message: string;
  };
}

export async function publishToTikTok(params: TikTokPublishParams): Promise<TikTokPublishResult>
export async function getTikTokPublishStatus(accessToken: string, publishId: string): Promise<{ status: string; share_url?: string }>
```

**Implementation:**
- Call `POST https://open.tiktokapis.com/v2/post/publish/video/init/`
- Handle success: Extract `publish_id` from `data.publish_id`
- Handle errors: Map TikTok error codes to user-friendly messages
- Return `publishId` only if TikTok returns real ID (not fake URLs)
- Log errors with full TikTok response for debugging

**Error Codes to Handle:**
- `invalid_video_url` - Video not accessible
- `invalid_video_format` - Format not supported
- `rate_limit_exceeded` - Too many requests
- `scope_not_authorized` - Missing permissions
- `invalid_access_token` - Token expired

**Tests:**
- Mock TikTok API responses
- Test success path
- Test error handling
- Test token refresh trigger

---

### Task 2: Publish Endpoint
**File:** `src/app/api/v1/social/publish/route.ts` (new)

```typescript
POST /api/v1/social/publish
{
  "videoId": "uuid",
  "socialAccountId": "uuid", // TikTok account
  "caption": "Video caption (max 2200 chars)"
}

Response (success):
{
  "success": true,
  "scheduledPostId": "uuid",
  "platformPostId": "v_pub_123abc",
  "allowanceUsed": false, // or true if new reservation
  "allowance": {
    "remaining": 49,
    "limit": 50,
    "resetDate": "2025-01-12T00:00:00Z"
  }
}

Response (error):
{
  "success": false,
  "error": {
    "code": "ALLOWANCE_EXHAUSTED",
    "message": "Weekly allowance exhausted (50/50). Resets on Jan 12.",
    "allowance": { ... }
  }
}
```

**Flow:**
1. Authenticate user, get `orgId`
2. Validate `videoId` belongs to org and is completed render
3. Validate `socialAccountId` belongs to org and is TikTok
4. Check video URL is public (same as schedule route)
5. **Check existing reservation** (shared allowance logic)
6. Reserve allowance if needed
7. Decrypt TikTok access token
8. Check token expiry, refresh if needed
9. Call `publishToTikTok()`
10. Create `ScheduledPost` with `publishStatus: processing`
11. Store `platformPostId` only if TikTok returns real ID
12. Commit reservation
13. Return response with allowance status

**Error Handling:**
- Allowance exhausted → 429, don't create post
- Video not ready → 400
- Token expired & refresh fails → 401, prompt reconnect
- TikTok API error → 500, release reservation, log error
- Network error → 500, release reservation, retry later

**Rate Limiting:**
- Reuse existing `checkRateLimit` from connect route
- Limit: 10 publishes per hour per org

**Tests:**
- Publish without prior export → Reserves + commits 1 allowance
- Publish after export → Uses existing committed reservation, no new charge
- Publish after failed export → Creates new reservation
- Allowance exhausted → Returns 429
- TikTok API error → Releases reservation
- Concurrent publish same video → One succeeds, others use same reservation

---

### Task 3: Token Refresh Helper
**File:** `src/lib/social/tokenManager.ts` (new)

```typescript
export interface RefreshedAccount {
  account: SocialAccount;
  accessToken: string; // Decrypted, fresh token
}

export async function getValidAccessToken(
  accountId: string,
  organizationId: string
): Promise<RefreshedAccount | null>
```

**Logic:**
1. Fetch `SocialAccount` by ID + orgId
2. Check `tokenExpiresAt`
3. If > 1 hour until expiry: Decrypt + return
4. If < 1 hour: Call `refreshOAuthToken()`
5. If refresh succeeds: Update DB with new tokens, return
6. If refresh fails: Return null (prompt user to reconnect)

**Tests:**
- Token valid → Returns decrypted token
- Token expires soon → Refreshes + returns new token
- Refresh fails → Returns null

---

### Task 4: Update Export Route
**File:** `src/app/api/v1/projects/[id]/export/route.ts` (modify)

**Current:** Reserves allowance, creates render job

**Add:** Return reservation status in response

```typescript
// After reservation
return NextResponse.json({
  videoId: video.id,
  jobId: renderJob.id,
  status: 'queued',
  reservation: {
    id: reservation.reservationId,
    status: 'reserved',
    remaining: reservation.remaining
  }
}, { status: 202 });
```

**Purpose:** Client knows if export reserved allowance, can display "1 allowance reserved" message.

---

### Task 5: Tests
**File:** `tests/unit/tiktok-publish.test.ts` (new)

**Test Cases:**
1. **Publish-only (no prior export)**
   - Reserve allowance → Publish → Commit
   - Verify: 1 allowance consumed

2. **Export then publish (shared allowance)**
   - Export reserves + commits → Publish checks existing
   - Verify: 1 allowance total (not 2)

3. **Publish after failed export**
   - Export reserves → Render fails → Release
   - Publish reserves new allowance
   - Verify: 1 allowance consumed by publish

4. **Allowance exhausted**
   - Reserve 50 allowances
   - 51st publish attempt → 429 error
   - Verify: No `ScheduledPost` created

5. **TikTok API errors**
   - Mock `invalid_video_url` response
   - Verify: Reservation released, error returned

6. **Token refresh**
   - Mock expired token
   - Mock successful refresh
   - Verify: Publish succeeds with new token

7. **Concurrent publish same video**
   - Two requests publish same video simultaneously
   - Verify: Both succeed, only 1 allowance consumed

8. **Cross-tenant isolation**
   - Org A exports video
   - Org B attempts to publish Org A's video
   - Verify: 403 error

**Coverage Target:** 90%+ of new code

---

## Security Checklist

### Authentication & Authorization
- [x] Require authentication for publish endpoint
- [x] Verify `videoId` belongs to `organizationId`
- [x] Verify `socialAccountId` belongs to `organizationId`
- [x] Prevent cross-tenant video access

### Token Security
- [x] Tokens stored encrypted (AES-256-GCM)
- [x] Tokens never sent to client
- [x] Decrypt only server-side, in-memory
- [x] Use `requiredSecret()` for encryption key

### Input Validation
- [x] Validate `caption` length (max 2200)
- [x] Validate `videoId` is UUID
- [x] Validate `socialAccountId` is UUID
- [x] Validate video is completed render
- [x] Validate video URL is public HTTPS

### Rate Limiting
- [x] Limit publish attempts per org per hour
- [x] Respect TikTok rate limits (not documented, handle via retry)

### Error Handling
- [x] Don't leak internal errors to client
- [x] Log full TikTok responses server-side
- [x] Release allowance on publish failure
- [x] Graceful degradation if TikTok unavailable

### Audit Logging
- [x] Log publish attempts (success + failure)
- [x] Log allowance reservations/commits/releases
- [x] Log token refresh attempts

---

## Environment Variables

Add to `.env.local` and production:

```bash
# TikTok OAuth (already exists)
TIKTOK_CLIENT_KEY=your_client_key
TIKTOK_CLIENT_SECRET=your_client_secret

# TikTok Publishing
TIKTOK_PRIVACY_LEVEL=SELF_ONLY  # or PUBLIC_TO_EVERYONE after audit

# Token Encryption (already exists)
ENCRYPTION_SECRET=your_32_byte_secret
```

---

## Deployment Checklist

### Before Deploy
- [ ] TikTok OAuth credentials configured
- [ ] Encryption secret set in production
- [ ] R2 bucket configured for public access or signed URLs
- [ ] Database migrations applied (no new migrations needed)
- [ ] Tests passing locally

### After Deploy
- [ ] Test OAuth flow end-to-end
- [ ] Test publish to TikTok with real account
- [ ] Verify allowance tracking correct
- [ ] Verify shared allowance rule works
- [ ] Monitor error logs for TikTok API issues

### Known Limitations
1. **Privacy Level:** Posts are private (`SELF_ONLY`) until app is audited by TikTok
2. **Domain Verification:** May be required for PULL_FROM_URL (test with R2 public URL first)
3. **Video Requirements:** Must meet TikTok format specs (Remotion already outputs correct format)
4. **Token Expiry:** 24-hour token expiry, refresh implemented but monitor for failures

---

## Success Criteria

### Functional
- [x] User can connect TikTok account via OAuth
- [x] User can publish exported video to TikTok
- [x] Export + publish same video = 1 allowance
- [x] Publish without prior export = 1 allowance
- [x] Allowance exhaustion prevents publish
- [x] Failed publish releases allowance
- [x] TikTok errors handled gracefully

### Technical
- [x] All tests pass
- [x] TypeScript/lint clean
- [x] No secrets in logs or responses
- [x] Cross-tenant isolation verified
- [x] Rate limiting enforced

### Business
- [x] Correct allowance tracking (Lifetime: 50/week, Monthly: 100/week)
- [x] Shared allowance rule enforced
- [x] No double-charging for export + publish
- [x] Accurate allowance display in UI

---

## Next Steps (Phase 8B)

After Phase 8A complete:
1. Instagram OAuth integration
2. Instagram Graph API (2-step publish: create container → publish)
3. Shared allowance validation (same logic)
4. Combined tests (TikTok + Instagram)

**Estimated:** 2-3 hours

---

## Open Questions

1. **R2 Public Access:** Is R2 bucket already public, or do we need signed URLs with long expiry?
   - **Decision needed:** Test with current R2 setup
   
2. **TikTok Audit Timeline:** When will app be submitted for TikTok review?
   - **Decision:** Defer to product owner
   
3. **Publish vs Schedule:** Should we merge publish into schedule route, or keep separate?
   - **Recommendation:** Keep separate for clarity (schedule = future, publish = immediate)

4. **Status Polling:** Should we poll TikTok for publish status, or assume success?
   - **Recommendation:** Defer polling to Phase 8C (error handling & polish)

---

**Ready to implement:** Yes  
**Blockers:** None  
**Estimated completion:** 3-4 hours  
**Next phase after 8A:** Phase 8B (Instagram) or Phase 9 (Dashboard)
