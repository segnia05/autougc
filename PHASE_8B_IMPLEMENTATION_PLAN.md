# Phase 8B Implementation Plan: Instagram Publishing

**Date:** January 2025  
**Status:** Ready to implement  
**Estimated Duration:** 2-3 hours  
**Complexity:** Medium (similar to TikTok, but 2-step publish flow)

---

## Executive Summary

Implement Instagram direct publishing using the **same shared allowance validation** as TikTok (Phase 8A). Instagram requires a 2-step publish flow:
1. Create media container (upload)
2. Publish container (make visible)

Both steps must succeed for a successful publish.

---

## Instagram Graph API Overview

### Documentation
- **API:** https://developers.facebook.com/docs/instagram-api/guides/content-publishing/
- **Method:** 2-step container publish
- **Authentication:** OAuth 2.0 (already implemented)
- **Required Permissions:** `instagram_basic`, `instagram_content_publish`

### Publishing Flow

```
Step 1: Create Container
POST https://graph.instagram.com/v18.0/{ig-user-id}/media
Body:
  {
    "video_url": "https://r2.example.com/exports/org/video.mp4",
    "caption": "Video caption",
    "media_type": "REELS"
  }

Response:
  {
    "id": "container_123abc"  // Container ID
  }

Step 2: Publish Container
POST https://graph.instagram.com/v18.0/{ig-user-id}/media_publish
Body:
  {
    "creation_id": "container_123abc"
  }

Response:
  {
    "id": "media_456def"  // Published media ID
  }

Step 3: Get Post URL (optional)
GET https://graph.instagram.com/v18.0/{media_id}?fields=permalink

Response:
  {
    "permalink": "https://www.instagram.com/p/ABC123/"
  }
```

### Key Differences from TikTok

| Feature | TikTok | Instagram |
|---------|--------|-----------|
| **Publish Steps** | 1 (PULL_FROM_URL) | 2 (create container → publish) |
| **Privacy Control** | SELF_ONLY / PUBLIC_TO_EVERYONE | Always public (Reels) |
| **Video Duration** | 3-60 seconds | 3-90 seconds (Reels) |
| **Aspect Ratio** | 9:16 recommended | 9:16 required (Reels) |
| **Token Expiry** | 24 hours | 60 days |
| **Account ID Type** | `open_id` | Instagram Business Account ID |

---

## Implementation Tasks

### Task 1: Instagram API Wrapper
**File:** `src/lib/social/instagram.ts` (new)

```typescript
export interface InstagramPublishParams {
  accessToken: string;
  igUserId: string; // Instagram Business Account ID
  videoUrl: string;
  caption: string;
  coverUrl?: string;
  shareToFeed?: boolean;
}

export interface InstagramPublishResult {
  success: boolean;
  mediaId?: string;
  permalink?: string;
  error?: {
    code: string;
    message: string;
    userMessage: string;
  };
}

export async function publishToInstagram(params: InstagramPublishParams): Promise<InstagramPublishResult>
export async function getInstagramMediaStatus(accessToken: string, containerId: string): Promise<{ status: string }>
```

**Implementation Steps:**
1. **Create Container:**
   - POST to `/v18.0/{ig-user-id}/media`
   - Wait for container creation (may take a few seconds)
   - Poll status if needed

2. **Publish Container:**
   - POST to `/v18.0/{ig-user-id}/media_publish`
   - Returns final media ID

3. **Get Permalink (optional):**
   - GET `/v18.0/{media-id}?fields=permalink`
   - Store as `postUrl` in `ScheduledPost`

**Error Codes to Handle:**
- `OAuthException` - Token expired or invalid
- `InvalidMediaId` - Container creation failed
- `MediaPostedBefore` - Duplicate post
- `VideoAspectRatioNotSupported` - Must be 9:16
- `VideoDurationTooLong` - Max 90 seconds for Reels
- `VideoTooLarge` - Max 100MB

---

### Task 2: Update Publish Endpoint
**File:** `src/app/api/v1/social/publish/route.ts` (modify)

**Changes Needed:**
1. Add Instagram case to platform validation:
   ```typescript
   if (socialAccount.platform !== "tiktok" && socialAccount.platform !== "instagram") {
     return NextResponse.json({
       success: false,
       error: {
         code: "PLATFORM_NOT_SUPPORTED",
         message: `Publishing to ${socialAccount.platform} is not yet supported.`,
       },
     }, { status: 400 });
   }
   ```

2. Add Instagram-specific validation:
   ```typescript
   // Instagram requires igUserId (stored in platformUserId)
   if (socialAccount.platform === "instagram") {
     if (!socialAccount.platformUserId) {
       return NextResponse.json({
         success: false,
         error: {
           code: "ACCOUNT_NOT_CONFIGURED",
           message: "Instagram account is not properly configured.",
         },
       }, { status: 400 });
     }
   }
   ```

3. Add Instagram publish branch:
   ```typescript
   if (socialAccount.platform === "instagram") {
     const publishResult = await publishToInstagram({
       accessToken: tokenResult.accessToken,
       igUserId: socialAccount.platformUserId,
       videoUrl: video.videoUrl,
       caption,
     });
     
     if (!publishResult.success) {
       // Release reservation if we created it
       if (reservationId && allowanceUsed && ...) {
         await UsageLedgerService.releaseReservation(reservationId);
       }
       
       return NextResponse.json({
         success: false,
         error: {
           code: publishResult.error?.code || "PUBLISH_FAILED",
           message: publishResult.error?.userMessage || "Failed to publish to Instagram",
         },
       }, { status: 500 });
     }
     
     // Create ScheduledPost with Instagram media ID and permalink
     const scheduledPost = await prisma.scheduledPost.create({
       data: {
         videoId: video.id,
         organizationId: orgId,
         socialAccountId: socialAccount.id,
         caption,
         scheduledFor: new Date(),
         publishStatus: "published", // Instagram publishes immediately
         platformPostId: publishResult.mediaId || null,
         postUrl: publishResult.permalink || null,
         requireApproval: false,
         approvalStatus: "none",
       },
     });
   }
   ```

**Key Difference:** Instagram publishes synchronously (no async processing), so `publishStatus` is `"published"` immediately on success.

---

### Task 3: Update OAuth Callback
**File:** `src/app/api/v1/social/callback/[platform]/route.ts` (modify)

**Instagram-Specific Requirements:**
1. After token exchange, fetch Instagram Business Account ID:
   ```typescript
   if (normalizedPlatform === "instagram") {
     // Instagram returns Facebook User ID, need to fetch IG Business Account
     const response = await fetch(
       `https://graph.instagram.com/v18.0/me/accounts?access_token=${tokenResult.accessToken}`
     );
     const data = await response.json();
     
     // Find Instagram Business Account
     const igAccount = data.data?.find(acc => acc.instagram_business_account);
     const igUserId = igAccount?.instagram_business_account?.id;
     
     if (!igUserId) {
       // Redirect with error: No Instagram Business Account
       const failed = new URL(returnTo, request.nextUrl.origin);
       failed.searchParams.set("social", "no_business_account");
       failed.searchParams.set("platform", "instagram");
       return NextResponse.redirect(failed);
     }
     
     // Store igUserId as platformUserId
     tokenResult.platformAccountId = igUserId;
   }
   ```

2. Store Instagram-specific metadata:
   - `platformUserId` = Instagram Business Account ID (not Facebook User ID)
   - `accountHandle` = Instagram username (from account info)

---

### Task 4: Tests
**File:** `tests/unit/instagram-publish.test.ts` (new)

**Test Cases:**
1. **2-Step Publish Success**
   - Mock create container → Success with container ID
   - Mock publish container → Success with media ID
   - Verify: 1 allowance consumed

2. **Container Creation Fails**
   - Mock create container → Error
   - Verify: Reservation released, error returned

3. **Container Creation Success, Publish Fails**
   - Mock create container → Success
   - Mock publish container → Error
   - Verify: Reservation released, error returned

4. **Shared Allowance (Export then Instagram Publish)**
   - Export video (commit reservation)
   - Publish to Instagram
   - Verify: No new allowance consumed (uses existing)

5. **Shared Allowance (TikTok then Instagram)**
   - Publish to TikTok (commit reservation)
   - Publish same video to Instagram
   - Verify: No new allowance consumed

6. **Multi-Platform Publishing**
   - Publish to TikTok + Instagram in parallel
   - Verify: Only 1 allowance consumed total

7. **Instagram-Specific Errors**
   - `VideoAspectRatioNotSupported`
   - `VideoDurationTooLong`
   - `MediaPostedBefore` (duplicate)

8. **Token Refresh for Instagram**
   - Token expires in 59 days (within 60-day window)
   - Verify: Token NOT refreshed (> 1 hour threshold)
   - Token expires in 30 minutes
   - Verify: Token refreshed

---

### Task 5: Update Token Manager
**File:** `src/lib/social/tokenManager.ts` (modify)

**Instagram Token Refresh Considerations:**
Instagram tokens expire in 60 days (vs TikTok's 24 hours). The current 1-hour threshold works, but we should add platform-specific thresholds:

```typescript
function getRefreshThreshold(platform: SocialPlatform): number {
  // Return threshold in minutes
  switch (platform) {
    case 'tiktok':
      return 60; // Refresh if expires within 1 hour
    case 'instagram':
      return 7 * 24 * 60; // Refresh if expires within 7 days
    case 'youtube':
      return 60;
    default:
      return 60;
  }
}

export async function getValidAccessToken(
  accountId: string,
  organizationId: string
): Promise<RefreshedAccount | null> {
  // ... existing code ...
  
  // Platform-specific refresh threshold
  const thresholdMinutes = getRefreshThreshold(account.platform as SocialPlatform);
  const thresholdDate = new Date(now.getTime() + thresholdMinutes * 60 * 1000);
  
  if (expiresAt && expiresAt > thresholdDate) {
    // Token still valid
    const accessToken = decryptToken(account.encryptedAccessToken);
    return { account, accessToken };
  }
  
  // ... refresh logic ...
}
```

---

## Instagram vs TikTok Comparison

### Similarities
- ✅ OAuth 2.0 authentication
- ✅ Encrypted token storage
- ✅ Shared allowance validation (same logic)
- ✅ Rate limiting (10/hour per org)
- ✅ Cross-tenant isolation
- ✅ Error handling and reservation cleanup

### Differences

| Aspect | TikTok | Instagram |
|--------|--------|-----------|
| **Publish Steps** | 1 step | 2 steps (create → publish) |
| **Async Processing** | Yes (poll status) | No (synchronous) |
| **Privacy Control** | SELF_ONLY / PUBLIC | Always public (Reels) |
| **Account ID** | `open_id` | Instagram Business Account ID |
| **Token Expiry** | 24 hours | 60 days |
| **Refresh Threshold** | 1 hour before | 7 days before |
| **Status After Publish** | `processing` | `published` |

---

## Security Checklist

- [x] Cross-tenant isolation (same as TikTok)
- [x] Rate limiting (same 10/hour limit)
- [x] Input validation (caption, video format)
- [x] Tokens encrypted and never exposed
- [x] Audit logging
- [x] Error messages don't leak internals
- [x] Shared allowance atomicity

**No new security concerns** - Instagram follows the same security model as TikTok.

---

## Environment Variables

No new variables! Uses existing:

```bash
# Instagram OAuth (already exist)
INSTAGRAM_CLIENT_ID=your_client_id
INSTAGRAM_CLIENT_SECRET=your_client_secret

# Token encryption (already exists)
ENCRYPTION_SECRET=your_32_byte_secret
```

---

## Migration Path

**No database changes required!** Uses existing schema:
- `SocialAccount` - Stores Instagram tokens and `igUserId`
- `UsageReservation` - Same shared allowance tracking
- `ScheduledPost` - Tracks Instagram posts

**Deployment:**
1. Add new files (instagram.ts, tests)
2. Modify existing files (publish route, callback, tokenManager)
3. Deploy (no migrations)
4. Test Instagram OAuth + publish end-to-end

---

## Known Limitations

1. **Instagram Business Account Required**
   - Personal Instagram accounts cannot publish via API
   - User must have Facebook Page linked to Instagram
   - **Action:** Add error message guiding users to convert to Business Account

2. **Reels Only**
   - API only supports Reels (9:16 aspect ratio)
   - Feed posts (1:1) not supported in this phase
   - **Future:** Add feed post support if needed

3. **Video Duration: 3-90 seconds**
   - Longer than TikTok (3-60 seconds)
   - Shorter videos should work on both platforms

4. **Token Expiry: 60 days**
   - Much longer than TikTok (24 hours)
   - Less frequent refreshes needed
   - **Monitor:** Still watch for refresh failures

5. **No Privacy Control**
   - Instagram Reels are always public
   - Users should be informed in UI

---

## Success Criteria

### Functional
- [ ] User can connect Instagram Business Account via OAuth
- [ ] User can publish exported video to Instagram
- [ ] Export + publish to Instagram = 1 allowance
- [ ] Publish to TikTok + Instagram = 1 allowance total
- [ ] Instagram-specific errors handled gracefully
- [ ] 2-step publish flow works reliably

### Technical
- [ ] Instagram API wrapper implemented
- [ ] Publish endpoint supports both platforms
- [ ] Token refresh works for Instagram (60-day expiry)
- [ ] Tests cover Instagram-specific scenarios
- [ ] TypeScript/lint clean

### Business
- [ ] Shared allowance rule enforced (same as TikTok)
- [ ] No double-charging for multi-platform publish
- [ ] Accurate allowance display for Instagram

---

## Estimated Timeline

- **Task 1:** Instagram API wrapper - 45 minutes
- **Task 2:** Update publish endpoint - 30 minutes
- **Task 3:** Update OAuth callback - 30 minutes
- **Task 4:** Tests - 45 minutes
- **Task 5:** Token manager updates - 15 minutes
- **Testing & Polish:** 15 minutes

**Total:** ~2.5 hours

---

## Open Questions

1. **Instagram username retrieval:** Need to fetch from Graph API or use account handle from token?
   - **Decision:** Fetch during OAuth callback, store as `accountHandle`

2. **Container status polling:** Should we poll container status before publishing?
   - **Decision:** No - Instagram processes quickly, publish immediately

3. **Permalink retrieval:** Should we fetch permalink immediately or defer?
   - **Decision:** Fetch immediately (adds ~100ms, but provides complete post info)

4. **Error retry logic:** Should we retry failed container creation?
   - **Decision:** No - Return error to user, let them retry manually

---

**Ready to implement:** Yes  
**Blockers:** None  
**Dependencies:** Phase 8A complete (TikTok publishing)  
**Estimated completion:** 2-3 hours
