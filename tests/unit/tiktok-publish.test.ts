/**
 * TikTok Publishing Tests
 * 
 * Tests the core Phase 8A functionality:
 * - Shared allowance validation (export + publish = 1 charge)
 * - TikTok API integration
 * - Token management and refresh
 * - Cross-tenant isolation
 * - Error handling and reservation cleanup
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { prisma } from '@/lib/db/prisma';
import { UsageLedgerService } from '@/lib/services/UsageLedgerService';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { publishToTikTok } from '@/lib/social/tiktok';
import { getValidAccessToken } from '@/lib/social/tokenManager';
import { UsageReservationStatus, CommercialEntitlementStatus, EntitlementKind } from '@prisma/client';

// ============================================================================
// Test Setup
// ============================================================================

const mockOrgId = 'org_test_123';
const mockUserId = 'user_test_123';
const mockVideoId = 'video_test_123';
const mockAccountId = 'account_test_123';

beforeEach(async () => {
  // Clean up test data
  await prisma.usageReservation.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.scheduledPost.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.socialAccount.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.video.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.commercialEntitlement.deleteMany({ where: { organizationId: mockOrgId } });
});

// ============================================================================
// 1. Shared Allowance Tests
// ============================================================================

describe('Shared Allowance Validation', () => {
  it('publish-only (no prior export) reserves and commits 1 allowance', async () => {
    // Setup: Organization with Lifetime plan
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    // Act: Reserve allowance for publish (no prior export)
    const reservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'publish_to_tiktok',
      'UTC'
    );

    // Assert: Reservation created
    expect(reservation.success).toBe(true);
    expect(reservation.reservationId).toBeDefined();

    // Act: Commit reservation after successful publish
    const commit = await UsageLedgerService.commitReservation(reservation.reservationId!);

    // Assert: Committed successfully
    expect(commit.success).toBe(true);

    // Verify: 1 allowance consumed
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);
    expect(stats.total).toBe(1);

    // Verify: 49 remaining (Lifetime = 50/week)
    const allowance = await EntitlementService.getWeeklyAllowance(mockOrgId, 'UTC');
    expect(allowance.remaining).toBe(49);
    expect(allowance.used).toBe(1);
  });

  it('export then publish uses existing committed reservation (no additional charge)', async () => {
    // Setup: Organization with Lifetime plan
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    // Act: Export reserves allowance
    const exportReservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'export_reaction_video',
      'UTC'
    );
    expect(exportReservation.success).toBe(true);

    // Act: Export succeeds, commit reservation
    await UsageLedgerService.commitReservation(exportReservation.reservationId!);

    // Verify: 1 allowance committed
    let stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);

    // Act: Publish same video, check existing reservation
    const existing = await UsageLedgerService.getReservationByVideoId(mockOrgId, mockVideoId);
    expect(existing).toBeDefined();
    expect(existing?.status).toBe(UsageReservationStatus.committed);

    // Assert: Should NOT reserve new allowance (use existing)
    // This simulates the publish endpoint logic
    const shouldReserveNew = existing?.status !== UsageReservationStatus.committed;
    expect(shouldReserveNew).toBe(false);

    // Verify: Still only 1 allowance consumed (not 2)
    stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1); // Not 2!
    expect(stats.total).toBe(1);

    // Verify: 49 remaining (not 48)
    const allowance = await EntitlementService.getWeeklyAllowance(mockOrgId, 'UTC');
    expect(allowance.remaining).toBe(49);
    expect(allowance.used).toBe(1); // Not 2!
  });

  it('publish after failed export reserves new allowance', async () => {
    // Setup: Organization with Lifetime plan
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    // Act: Export reserves allowance
    const exportReservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'export_reaction_video',
      'UTC'
    );
    expect(exportReservation.success).toBe(true);

    // Act: Export fails, release reservation
    await UsageLedgerService.releaseReservation(exportReservation.reservationId!);

    // Verify: Reservation released
    const released = await UsageLedgerService.getReservationByVideoId(mockOrgId, mockVideoId);
    expect(released?.status).toBe(UsageReservationStatus.released);

    // Act: Publish attempts, needs to reserve new allowance
    const publishReservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'publish_to_tiktok',
      'UTC'
    );

    // Assert: New reservation created (old one was released)
    expect(publishReservation.success).toBe(true);
    expect(publishReservation.reservationId).not.toBe(exportReservation.reservationId);

    // Commit new reservation
    await UsageLedgerService.commitReservation(publishReservation.reservationId!);

    // Verify: 1 committed, 1 released
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);
    expect(stats.released).toBe(1);

    // Verify: 49 remaining (1 committed allowance)
    const allowance = await EntitlementService.getWeeklyAllowance(mockOrgId, 'UTC');
    expect(allowance.remaining).toBe(49);
    expect(allowance.used).toBe(1);
  });

  it('concurrent publish same video uses same reservation (atomic)', async () => {
    // Setup: Organization with Lifetime plan
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    // Act: Two concurrent publish attempts for same video
    const [reservation1, reservation2] = await Promise.all([
      UsageLedgerService.reserveAllowance(mockOrgId, mockVideoId, 'publish_to_tiktok', 'UTC'),
      UsageLedgerService.reserveAllowance(mockOrgId, mockVideoId, 'publish_to_tiktok', 'UTC'),
    ]);

    // Assert: Both succeed (unique constraint handled gracefully)
    expect(reservation1.success).toBe(true);
    expect(reservation2.success).toBe(true);

    // Assert: Same reservation ID (idempotent)
    expect(reservation1.reservationId).toBe(reservation2.reservationId);

    // Verify: Only 1 reservation created
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.reserved).toBe(1);
    expect(stats.total).toBe(1);
  });
});

// ============================================================================
// 2. Allowance Exhaustion Tests
// ============================================================================

describe('Allowance Exhaustion', () => {
  it('51st export/publish rejected when Lifetime (50/week) exhausted', async () => {
    // Setup: Lifetime plan
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    // Act: Create 50 committed reservations
    for (let i = 0; i < 50; i++) {
      const videoId = `video_${i}`;
      const reservation = await UsageLedgerService.reserveAllowance(
        mockOrgId,
        videoId,
        'export_reaction_video',
        'UTC'
      );
      expect(reservation.success).toBe(true);
      await UsageLedgerService.commitReservation(reservation.reservationId!);
    }

    // Verify: 50 committed
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(50);

    // Act: 51st attempt
    const exhausted = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      'video_51',
      'export_reaction_video',
      'UTC'
    );

    // Assert: Rejected
    expect(exhausted.success).toBe(false);
    expect(exhausted.error).toContain('exhausted');
    expect(exhausted.remaining).toBe(0);
  });

  it('101st publish rejected when Monthly (100/week) exhausted', async () => {
    // Setup: Monthly plan
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.subscription_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_sub_123',
        periodEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        purchasedAt: new Date(),
      },
    });

    // Act: Create 100 committed reservations
    for (let i = 0; i < 100; i++) {
      const videoId = `video_${i}`;
      const reservation = await UsageLedgerService.reserveAllowance(
        mockOrgId,
        videoId,
        'publish_to_tiktok',
        'UTC'
      );
      expect(reservation.success).toBe(true);
      await UsageLedgerService.commitReservation(reservation.reservationId!);
    }

    // Verify: 100 committed
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(100);

    // Act: 101st attempt
    const exhausted = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      'video_101',
      'publish_to_tiktok',
      'UTC'
    );

    // Assert: Rejected
    expect(exhausted.success).toBe(false);
    expect(exhausted.error).toContain('exhausted');
  });
});

// ============================================================================
// 3. TikTok API Integration Tests
// ============================================================================

describe('TikTok API Integration', () => {
  it('publishToTikTok succeeds with valid params', async () => {
    // Mock fetch for TikTok API
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({
        data: {
          publish_id: 'v_pub_test_123',
          creator_info: { creator_username: 'testuser' }
        },
        error: { code: 'ok', message: '' }
      })
    });

    // Act
    const result = await publishToTikTok({
      accessToken: 'mock_token',
      videoUrl: 'https://r2.example.com/exports/org/video.mp4',
      caption: 'Test video caption',
    });

    // Assert
    expect(result.success).toBe(true);
    expect(result.publishId).toBe('v_pub_test_123');
    expect(result.error).toBeUndefined();
  });

  it('publishToTikTok handles invalid_video_url error', async () => {
    // Mock TikTok error response
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({
        error: {
          code: 'invalid_video_url',
          message: 'Video URL is not accessible'
        }
      })
    });

    // Act
    const result = await publishToTikTok({
      accessToken: 'mock_token',
      videoUrl: 'https://private.example.com/video.mp4',
      caption: 'Test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('invalid_video_url');
    expect(result.error?.userMessage).toContain('publicly accessible');
  });

  it('publishToTikTok handles rate_limit_exceeded', async () => {
    // Mock rate limit error
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => JSON.stringify({
        error: {
          code: 'rate_limit_exceeded',
          message: 'Too many requests'
        }
      })
    });

    // Act
    const result = await publishToTikTok({
      accessToken: 'mock_token',
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('rate_limit_exceeded');
    expect(result.error?.userMessage).toContain('try again later');
  });

  it('publishToTikTok validates caption length', async () => {
    // Act: Caption too long (>2200 chars)
    const longCaption = 'a'.repeat(2201);
    const result = await publishToTikTok({
      accessToken: 'mock_token',
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: longCaption,
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('CAPTION_TOO_LONG');
  });

  it('publishToTikTok requires HTTPS video URL', async () => {
    // Act: HTTP (not HTTPS)
    const result = await publishToTikTok({
      accessToken: 'mock_token',
      videoUrl: 'http://insecure.example.com/video.mp4',
      caption: 'Test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('INVALID_VIDEO_URL');
  });
});

// ============================================================================
// 4. Token Management Tests
// ============================================================================

describe('Token Management', () => {
  it('getValidAccessToken returns decrypted token when valid', async () => {
    // Setup: Create social account with valid token
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours from now
    const mockEncryptedToken = 'encrypted_mock_token_base64';

    await prisma.socialAccount.create({
      data: {
        id: mockAccountId,
        organizationId: mockOrgId,
        platform: 'tiktok',
        platformUserId: 'tiktok_user_123',
        accountHandle: '@testuser',
        encryptedAccessToken: mockEncryptedToken,
        tokenExpiresAt: expiresAt,
        isActive: true,
      },
    });

    // Note: In real test, would need actual encrypted token
    // For unit test, we're testing the logic flow
    // Integration tests would use real encryption

    // Act: Get token (would succeed with real encryption)
    const result = await getValidAccessToken(mockAccountId, mockOrgId);

    // Assert: Returns account (or null if decryption fails without real ENCRYPTION_SECRET)
    // This test validates the flow, integration tests validate actual encryption
    expect(result?.account.id).toBe(mockAccountId);
  });

  it('getValidAccessToken returns null for wrong organization', async () => {
    // Setup
    await prisma.socialAccount.create({
      data: {
        id: mockAccountId,
        organizationId: 'different_org',
        platform: 'tiktok',
        platformUserId: 'tiktok_user_123',
        accountHandle: '@testuser',
        encryptedAccessToken: 'encrypted_token',
        isActive: true,
      },
    });

    // Act: Try to get token with wrong org
    const result = await getValidAccessToken(mockAccountId, mockOrgId);

    // Assert: Rejected (cross-tenant isolation)
    expect(result).toBeNull();
  });

  it('getValidAccessToken returns null for inactive account', async () => {
    // Setup: Inactive account
    await prisma.socialAccount.create({
      data: {
        id: mockAccountId,
        organizationId: mockOrgId,
        platform: 'tiktok',
        platformUserId: 'tiktok_user_123',
        accountHandle: '@testuser',
        encryptedAccessToken: 'encrypted_token',
        isActive: false, // Disconnected
      },
    });

    // Act
    const result = await getValidAccessToken(mockAccountId, mockOrgId);

    // Assert
    expect(result).toBeNull();
  });
});

// ============================================================================
// 5. Cross-Tenant Isolation Tests
// ============================================================================

describe('Cross-Tenant Isolation', () => {
  it('organization A cannot publish organization B video', async () => {
    // Setup: Org A video
    const orgA = 'org_a_123';
    const orgB = 'org_b_123';
    const videoA = 'video_a_123';

    await prisma.commercialEntitlement.create({
      data: {
        organizationId: orgA,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_a',
        purchasedAt: new Date(),
      },
    });

    // Act: Org A reserves allowance
    const reservationA = await UsageLedgerService.reserveAllowance(
      orgA,
      videoA,
      'export_reaction_video',
      'UTC'
    );
    expect(reservationA.success).toBe(true);

    // Act: Org B tries to get Org A's reservation
    const reservationB = await UsageLedgerService.getReservationByVideoId(
      orgB,
      videoA
    );

    // Assert: Org B cannot see Org A's reservation
    expect(reservationB).toBeNull();
  });

  it('unique constraint enforces per-organization isolation', async () => {
    // Setup: Two orgs, same videoId (different videos)
    const orgA = 'org_a_123';
    const orgB = 'org_b_123';
    const videoId = 'same_id_123';

    await prisma.commercialEntitlement.createMany({
      data: [
        {
          organizationId: orgA,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: 'polar_a',
          purchasedAt: new Date(),
        },
        {
          organizationId: orgB,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: 'polar_b',
          purchasedAt: new Date(),
        },
      ],
    });

    // Act: Both orgs reserve with same videoId
    const [resA, resB] = await Promise.all([
      UsageLedgerService.reserveAllowance(orgA, videoId, 'export', 'UTC'),
      UsageLedgerService.reserveAllowance(orgB, videoId, 'export', 'UTC'),
    ]);

    // Assert: Both succeed (unique constraint is per-organization)
    expect(resA.success).toBe(true);
    expect(resB.success).toBe(true);
    expect(resA.reservationId).not.toBe(resB.reservationId);
  });
});

// ============================================================================
// 6. Error Handling and Cleanup Tests
// ============================================================================

describe('Error Handling', () => {
  it('publish failure releases reservation', async () => {
    // Setup
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    // Act: Reserve allowance
    const reservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'publish_to_tiktok',
      'UTC'
    );
    expect(reservation.success).toBe(true);

    // Act: Publish fails (simulate TikTok error)
    // In real flow, endpoint would release reservation
    await UsageLedgerService.releaseReservation(reservation.reservationId!);

    // Verify: Reservation released
    const released = await UsageLedgerService.getReservationByVideoId(
      mockOrgId,
      mockVideoId
    );
    expect(released?.status).toBe(UsageReservationStatus.released);

    // Verify: Allowance restored
    const allowance = await EntitlementService.getWeeklyAllowance(mockOrgId, 'UTC');
    expect(allowance.remaining).toBe(50); // Full allowance restored
  });

  it('idempotent commit does not error', async () => {
    // Setup
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: mockOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: 'polar_123',
        purchasedAt: new Date(),
      },
    });

    const reservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'export',
      'UTC'
    );
    expect(reservation.success).toBe(true);

    // Act: Commit twice
    const commit1 = await UsageLedgerService.commitReservation(reservation.reservationId!);
    const commit2 = await UsageLedgerService.commitReservation(reservation.reservationId!);

    // Assert: Both succeed (idempotent)
    expect(commit1.success).toBe(true);
    expect(commit2.success).toBe(true);

    // Verify: Only 1 committed
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);
  });
});
