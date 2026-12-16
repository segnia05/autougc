# Phase 8 Status & Next Steps

**Current Progress:** 63% (7/11 phases complete)  
**Phase 8 Scope:** Social Publishing (TikTok + Instagram)  
**Complexity:** High (requires external API integration + shared allowance validation)

---

## What's Already Built

### ✅ Infrastructure Ready
1. **OAuth System** (`src/lib/social/oauth.ts`)
   - State generation with HMAC signatures
   - 10-minute TTL validation
   - Tamper-proof state encoding

2. **Token Encryption** (`src/lib/social/crypto.ts`)
   - AES-256-GCM encryption
   - Encrypted storage in database
   - Secure decryption with auth tags

3. **Database Schema** (`prisma/schema.prisma`)
   - `SocialAccount` table (platform, tokens, expiry)
   - `ScheduledPost` table (video, platform, status)
   - Proper indexes and relationships

4. **Social API Routes** (`src/app/api/v1/social/`)
   - `/connect/[platform]` - OAuth initiation
   - `/callback/[platform]` - OAuth callback
   - `/accounts` - List connected accounts
   - `/schedule` - Schedule posts

### ✅ Shared Allowance Foundation (Phase 6-7)
- Export reserves allowance with `videoId`
- Database unique constraint: `(organizationId, videoId)`
- Idempotent reservation prevents duplicate charges
- Ready for publish to check existing reservation

---

## Phase 8 Key Requirements

### Critical: Shared Allowance Validation
**Goal:** Export + Publish = 1 allowance (not 2)

**Implementation:**
```typescript
// In publish endpoint
const existingReservation = await prisma.usageReservation.findUnique({
  where: {
    organizationId_videoId: {
      organizationId: orgId,
      videoId: videoId
    }
  }
});

if (existingReservation) {
  // Video already exported → allowance already reserved/committed
  // Don't reserve again!
  if (existingReservation.status === "committed") {
    // Export succeeded, proceed with publish (no new reservation)
    await publishToTikTok(...);
  } else {
    // Export failed or pending → cannot publish yet
    return { error: "Video export must complete before publishing" };
  }
} else {
  // First action is publish (no prior export)
  // Reserve allowance now
  const reservation = await UsageLedgerService.reserveAllowance(...);
  if (!reservation.success) {
    return { error: "Weekly allowance exceeded", ...allowance };
  }
  
  await publishToTikTok(...);
  
  // Commit on success
  await UsageLedgerService.commitAllowance(...);
}
```

**Test Cases:**
1. Export → Publish → Verify 1 allowance consumed
2. Publish (no export) → Verify 1 allowance consumed
3. Export fails → Publish → Verify publish reserves new allowance
4. Export + Publish to 2 platforms → Verify 1 allowance total

---

## Implementation Approach (Recommended)

### Option A: Incremental (Recommended)
Implement in smaller, testable phases:

**Phase 8A: TikTok Publishing (3-4 hours)**
- TikTok OAuth flow
- TikTok Content Posting API integration
- Shared allowance validation
- Basic error handling
- 5-7 tests

**Phase 8B: Instagram Publishing (2-3 hours)**
- Instagram OAuth flow
- Instagram Graph API integration
- 2-step publish (create container → publish)
- Shared allowance validation
- 5-7 tests

**Phase 8C: Error Handling & Polish (2-3 hours)**
- Token refresh logic
- Rate limit handling
- Platform-specific error messages
- Reconnect flows
- 5-7 tests

**Total:** 7-10 hours over 2-3 sessions

### Option B: Full Phase 8 (8-12 hours)
Implement everything at once:
- TikTok + Instagram OAuth
- Both publishing APIs
- Shared allowance
- Error handling
- Token management
- 15-20 tests

**Risk:** Longer debugging cycles, harder to isolate issues

---

## Decision Point

**Question for you:** How would you like to proceed?

1. **Continue with Phase 8A (TikTok only)** - Smaller, faster iteration
2. **Continue with full Phase 8** - Complete but longer
3. **Skip Phase 8 for now, move to Phase 9** - Dashboard UI (lower complexity)
4. **Stop here and test Phases 1-7** - Validate foundation before adding more

**My Recommendation:** Option 1 (Phase 8A - TikTok only)
- Validates shared allowance with one platform
- Faster feedback loop
- Can add Instagram later if TikTok works
- Reduces risk of integration issues

---

## What's Remaining (Phases 8-11)

### Phase 8: Social Publishing (Current)
**Effort:** 7-10 hours  
**Complexity:** High (external APIs, OAuth, error handling)

### Phase 9: User Dashboard
**Effort:** 4-6 hours  
**Complexity:** Medium (UI + data aggregation)

### Phase 10: Security & Performance
**Effort:** 5-8 hours  
**Complexity:** High (audit, optimization, load testing)

### Phase 11: E2E Verification
**Effort:** 4-6 hours  
**Complexity:** Medium (integration tests, acceptance criteria)

**Total Remaining:** 20-30 hours

---

## Current State Summary

### What Works ✅
- Database schema complete
- OAuth infrastructure ready
- Token encryption working
- Shared allowance foundation ready
- Render worker integrated with UsageLedgerService
- Studio enforces correct pricing/allowances

### What Needs Work ⏳
- TikTok publishing integration
- Instagram publishing integration
- Shared allowance validation tests
- Token refresh logic
- Platform error handling
- User dashboard UI
- E2E tests

### Known Gaps 🔴
- Tests not yet run (need database setup)
- TikTok domain verification required (R2 public URLs)
- Instagram requires 2-step publish flow
- Token refresh cron job not implemented

---

## Next Action

**Waiting for your direction:**
- Continue with Phase 8A (TikTok)?
- Continue with full Phase 8 (TikTok + Instagram)?
- Move to Phase 9 (Dashboard)?
- Stop and test current implementation?

---

**Last Updated:** January 2025  
**Completed:** Phases 0-7 (63%)  
**Remaining:** Phases 8-11 (37%)
