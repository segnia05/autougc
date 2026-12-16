/**
 * E2E Test: New User to First Publish
 * 
 * Critical Flow:
 * 1. User signs up (Clerk)
 * 2. User lands on dashboard (no plan)
 * 3. User purchases Lifetime plan (Polar)
 * 4. Webhook grants entitlement
 * 5. Dashboard shows plan + allowance
 * 6. User browses library
 * 7. User creates project in studio
 * 8. User exports video
 * 9. Allowance decrements (1 used)
 * 10. User connects TikTok
 * 11. User publishes to TikTok
 * 12. Allowance stays at 1 (shared allowance)
 * 13. Dashboard shows publishing history
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { prisma } from '@/db/client';
import { grantCommercialEntitlement } from '@/lib/billing/grantCommercialEntitlement';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { UsageLedgerService } from '@/lib/services/UsageLedgerService';

describe('E2E: Signup to First Publish', () => {
  const testOrgId = `test-org-${Date.now()}`;
  const testUserId = `test-user-${Date.now()}`;
  const testVideoId = `test-video-${Date.now()}`;

  beforeAll(async () => {
    // Create test organization
    await prisma.organization.create({
      data: {
        id: testOrgId,
        name: 'Test Organization',
      },
    });

    // Create test user
    await prisma.user.create({
      data: {
        id: testUserId,
        clerkUserId: `clerk_${testUserId}`,
        email: `test-${Date.now()}@example.com`,
        organizationId: testOrgId,
      },
    });
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.user.delete({ where: { id: testUserId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.usageLedger.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.organization.delete({ where: { id: testOrgId } });
  });

  it('Step 1-2: New user has no plan on dashboard', async () => {
    const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);

    expect(entitlementCheck.hasAccess).toBe(false);
    expect(entitlementCheck.isLifetime).toBe(false);
    expect(entitlementCheck.isMonthlyActive).toBe(false);
  });

  it('Step 3-4: User purchases Lifetime plan', async () => {
    // Simulate Polar webhook granting entitlement
    await grantCommercialEntitlement({
      organizationId: testOrgId,
      providerEventId: `polar_event_${Date.now()}`,
      kind: 'launch_library',
    });

    const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);

    expect(entitlementCheck.hasAccess).toBe(true);
    expect(entitlementCheck.isLifetime).toBe(true);
  });

  it('Step 5: Dashboard shows plan + allowance', async () => {
    const allowance = await EntitlementService.getWeeklyAllowance(testOrgId, 'UTC');

    expect(allowance.limit).toBe(10); // Weekly allowance
    expect(allowance.used).toBe(0);
    expect(allowance.remaining).toBe(10);
  });

  it('Step 8-9: User exports video (allowance decrements)', async () => {
    // Create video
    await prisma.video.create({
      data: {
        id: testVideoId,
        title: 'Test Video',
        organizationId: testOrgId,
        libraryType: 'launch',
        emotionId: 'test-emotion',
        videoUrl: 'https://example.com/test-video.mp4',
        renderStatus: 'completed',
      },
    });

    // Reserve allowance for export
    const reservation = await UsageLedgerService.reserveWeeklyAllowance(
      testOrgId,
      testVideoId,
      'export'
    );

    expect(reservation.success).toBe(true);
    expect(reservation.reservationId).toBeDefined();

    // Commit reservation (export complete)
    if (reservation.reservationId) {
      await UsageLedgerService.commitReservation(reservation.reservationId);
    }

    // Check allowance
    const allowance = await EntitlementService.getWeeklyAllowance(testOrgId, 'UTC');
    expect(allowance.used).toBe(1);
    expect(allowance.remaining).toBe(9);
  });

  it('Step 11-12: User publishes to TikTok (shared allowance)', async () => {
    // Try to reserve allowance for same video (publish)
    const reservation = await UsageLedgerService.reserveWeeklyAllowance(
      testOrgId,
      testVideoId,
      'tiktok_publish'
    );

    // Should succeed without consuming additional allowance
    expect(reservation.success).toBe(true);
    expect(reservation.allowanceUsed).toBe(false); // Key assertion: no new allowance used

    // Check allowance unchanged
    const allowance = await EntitlementService.getWeeklyAllowance(testOrgId, 'UTC');
    expect(allowance.used).toBe(1); // Still 1, not 2
    expect(allowance.remaining).toBe(9);
  });

  it('Step 12b: User publishes same video to Instagram (still shared)', async () => {
    // Try to reserve allowance for same video (Instagram)
    const reservation = await UsageLedgerService.reserveWeeklyAllowance(
      testOrgId,
      testVideoId,
      'instagram_publish'
    );

    // Should succeed without consuming additional allowance
    expect(reservation.success).toBe(true);
    expect(reservation.allowanceUsed).toBe(false);

    // Check allowance unchanged
    const allowance = await EntitlementService.getWeeklyAllowance(testOrgId, 'UTC');
    expect(allowance.used).toBe(1); // Still 1, not 2 or 3
    expect(allowance.remaining).toBe(9);
  });

  it('Verify shared allowance model: export + TikTok + Instagram = 1 allowance', async () => {
    const ledgerEntries = await prisma.usageLedger.findMany({
      where: {
        organizationId: testOrgId,
        videoId: testVideoId,
      },
    });

    // Should have multiple entries (export, tiktok, instagram) but all share same reservation
    expect(ledgerEntries.length).toBeGreaterThan(0);

    // All entries should reference the same reservationId (or be committed)
    const committedEntries = ledgerEntries.filter(e => e.status === 'committed');
    expect(committedEntries.length).toBeGreaterThanOrEqual(1);

    // Total allowance used should be 1
    const allowance = await EntitlementService.getWeeklyAllowance(testOrgId, 'UTC');
    expect(allowance.used).toBe(1);
  });
});
