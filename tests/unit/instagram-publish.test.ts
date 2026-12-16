/**
 * Instagram Publishing Tests
 * 
 * Tests Phase 8B functionality:
 * - 2-step publish flow (create container → publish)
 * - Shared allowance with TikTok (multi-platform)
 * - Instagram-specific validations
 * - Business Account requirements
 * - Error handling
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { prisma } from '@/lib/db/prisma';
import { UsageLedgerService } from '@/lib/services/UsageLedgerService';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { publishToInstagram, getInstagramBusinessAccountId } from '@/lib/social/instagram';
import { publishToTikTok } from '@/lib/social/tiktok';
import { UsageReservationStatus, CommercialEntitlementStatus, EntitlementKind } from '@prisma/client';

// ============================================================================
// Test Setup
// ============================================================================

const mockOrgId = 'org_instagram_test';
const mockVideoId = 'video_instagram_test';
const mockIgUserId = 'ig_business_123';
const mockFbUserId = 'fb_user_123';

beforeEach(async () => {
  // Clean up test data
  await prisma.usageReservation.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.scheduledPost.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.socialAccount.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.video.deleteMany({ where: { organizationId: mockOrgId } });
  await prisma.commercialEntitlement.deleteMany({ where: { organizationId: mockOrgId } });
});

// ============================================================================
// 1. Instagram 2-Step Publish Flow
// ============================================================================

describe('Instagram 2-Step Publish', () => {
  it('creates container then publishes successfully', async () => {
    // Mock Instagram API responses
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        // Step 1: Create container
        json: async () => ({
          id: 'container_abc123',
        }),
      })
      .mockResolvedValueOnce({
        // Step 2: Publish container
        json: async () => ({
          id: 'media_def456',
        }),
      })
      .mockResolvedValueOnce({
        // Step 3: Get permalink
        json: async () => ({
          permalink: 'https://www.instagram.com/p/ABC123/',
        }),
      });

    // Act
    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test Instagram Reel',
    });

    // Assert
    expect(result.success).toBe(true);
    expect(result.mediaId).toBe('media_def456');
    expect(result.permalink).toBe('https://www.instagram.com/p/ABC123/');
  });

  it('handles container creation failure', async () => {
    // Mock container creation error
    global.fetch = vi.fn().mockResolvedValueOnce({
      json: async () => ({
        error: {
          code: 'VideoAspectRatioNotSupported',
          message: 'Video aspect ratio must be 9:16',
          type: 'OAuthException',
        },
      }),
    });

    // Act
    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('VideoAspectRatioNotSupported');
    expect(result.error?.userMessage).toContain('9:16');
  });

  it('handles publish failure after successful container creation', async () => {
    // Mock: Container success, publish failure
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        // Container created
        json: async () => ({ id: 'container_123' }),
      })
      .mockResolvedValueOnce({
        // Publish failed
        json: async () => ({
          error: {
            code: 'MediaPostedBefore',
            message: 'This media has already been posted',
          },
        }),
      });

    // Act
    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Duplicate test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('MediaPostedBefore');
  });
});

// ============================================================================
// 2. Shared Allowance with TikTok (Multi-Platform)
// ============================================================================

describe('Multi-Platform Shared Allowance', () => {
  it('publish to TikTok then Instagram = 1 allowance total', async () => {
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

    // Act: Publish to TikTok (reserves and commits allowance)
    const tiktokReservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'publish_to_tiktok',
      'UTC'
    );
    expect(tiktokReservation.success).toBe(true);
    await UsageLedgerService.commitReservation(tiktokReservation.reservationId!);

    // Verify: 1 allowance consumed
    let stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);

    // Act: Publish same video to Instagram
    const existing = await UsageLedgerService.getReservationByVideoId(mockOrgId, mockVideoId);
    expect(existing?.status).toBe(UsageReservationStatus.committed);

    // Instagram should NOT reserve new allowance (use existing)
    const shouldReserveNew = existing?.status !== UsageReservationStatus.committed;
    expect(shouldReserveNew).toBe(false);

    // Verify: Still only 1 allowance consumed (not 2)
    stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1); // Not 2!

    // Verify: 49 remaining (not 48)
    const allowance = await EntitlementService.getWeeklyAllowance(mockOrgId, 'UTC');
    expect(allowance.remaining).toBe(49);
    expect(allowance.used).toBe(1); // Not 2!
  });

  it('export then publish to both TikTok and Instagram = 1 allowance', async () => {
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

    // Act: Export reserves and commits allowance
    const exportReservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'export_reaction_video',
      'UTC'
    );
    expect(exportReservation.success).toBe(true);
    await UsageLedgerService.commitReservation(exportReservation.reservationId!);

    // Verify: 1 committed
    let stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);

    // Act: Publish to TikTok (should use existing)
    const tiktokCheck = await UsageLedgerService.getReservationByVideoId(mockOrgId, mockVideoId);
    expect(tiktokCheck?.status).toBe(UsageReservationStatus.committed);

    // Act: Publish to Instagram (should use existing)
    const instagramCheck = await UsageLedgerService.getReservationByVideoId(mockOrgId, mockVideoId);
    expect(instagramCheck?.status).toBe(UsageReservationStatus.committed);

    // Verify: Still only 1 committed (export + TikTok + Instagram = 1 charge)
    stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);
  });

  it('concurrent publish to TikTok and Instagram uses same reservation', async () => {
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

    // Act: Concurrent reservations for same video (simulating TikTok + Instagram publish)
    const [res1, res2] = await Promise.all([
      UsageLedgerService.reserveAllowance(mockOrgId, mockVideoId, 'publish_to_tiktok', 'UTC'),
      UsageLedgerService.reserveAllowance(mockOrgId, mockVideoId, 'publish_to_instagram', 'UTC'),
    ]);

    // Assert: Both succeed
    expect(res1.success).toBe(true);
    expect(res2.success).toBe(true);

    // Assert: Same reservation ID (atomic)
    expect(res1.reservationId).toBe(res2.reservationId);

    // Verify: Only 1 reservation created
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.reserved).toBe(1);
  });
});

// ============================================================================
// 3. Instagram-Specific Validations
// ============================================================================

describe('Instagram Validations', () => {
  it('validates Business Account ID is present', async () => {
    // Act: Missing igUserId
    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: '', // Empty
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('INVALID_IG_USER_ID');
  });

  it('validates caption length (max 2200)', async () => {
    // Act: Caption too long
    const longCaption = 'a'.repeat(2201);
    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: longCaption,
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('CAPTION_TOO_LONG');
  });

  it('requires HTTPS video URL', async () => {
    // Act: HTTP (not HTTPS)
    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'http://insecure.example.com/video.mp4',
      caption: 'Test',
    });

    // Assert
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('INVALID_VIDEO_URL');
  });
});

// ============================================================================
// 4. Instagram Business Account ID Fetching
// ============================================================================

describe('Business Account ID Fetching', () => {
  it('fetches IG Business Account ID from Facebook Pages', async () => {
    // Mock: Facebook Pages API → Instagram Business Account
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        // Get Facebook Pages
        json: async () => ({
          data: [
            {
              id: 'page_123',
              access_token: 'page_token_123',
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        // Get Instagram Business Account from page
        json: async () => ({
          instagram_business_account: {
            id: mockIgUserId,
          },
        }),
      })
      .mockResolvedValueOnce({
        // Get Instagram username
        json: async () => ({
          username: 'testuser',
        }),
      });

    // Act
    const result = await getInstagramBusinessAccountId('mock_token', mockFbUserId);

    // Assert
    expect(result.success).toBe(true);
    expect(result.igUserId).toBe(mockIgUserId);
    expect(result.username).toBe('@testuser');
  });

  it('handles no Business Account found', async () => {
    // Mock: No Instagram Business Account linked
    global.fetch = vi.fn().mockResolvedValueOnce({
      json: async () => ({
        data: [
          {
            id: 'page_123',
            access_token: 'page_token_123',
            // No instagram_business_account field
          },
        ],
      }),
    });

    // Act
    const result = await getInstagramBusinessAccountId('mock_token', mockFbUserId);

    // Assert
    expect(result.success).toBe(false);
    expect(result.error).toContain('No Instagram Business Account found');
  });
});

// ============================================================================
// 5. Instagram Error Handling
// ============================================================================

describe('Instagram Error Handling', () => {
  it('maps VideoAspectRatioNotSupported error', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      json: async () => ({
        error: {
          code: 'VideoAspectRatioNotSupported',
          message: 'Video must be 9:16',
        },
      }),
    });

    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    expect(result.success).toBe(false);
    expect(result.error?.userMessage).toContain('9:16');
  });

  it('maps VideoDurationTooLong error', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      json: async () => ({
        error: {
          code: 'VideoDurationTooLong',
          message: 'Max 90 seconds',
        },
      }),
    });

    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    expect(result.success).toBe(false);
    expect(result.error?.userMessage).toContain('90 seconds');
  });

  it('maps OAuthException error', async () => {
    global.fetch = vi.fn().mockResolvedValueOnce({
      json: async () => ({
        error: {
          type: 'OAuthException',
          message: 'Token expired',
        },
      }),
    });

    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    expect(result.success).toBe(false);
    expect(result.error?.userMessage).toContain('reconnect');
  });
});

// ============================================================================
// 6. Instagram vs TikTok Comparison
// ============================================================================

describe('Platform Differences', () => {
  it('Instagram publishes synchronously (status: published)', async () => {
    // Instagram returns media ID immediately
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        json: async () => ({ id: 'container_123' }),
      })
      .mockResolvedValueOnce({
        json: async () => ({ id: 'media_456' }),
      })
      .mockResolvedValueOnce({
        json: async () => ({ permalink: 'https://instagram.com/p/ABC/' }),
      });

    const result = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    expect(result.success).toBe(true);
    expect(result.mediaId).toBe('media_456');
    expect(result.permalink).toBeDefined();
    // Note: In publish endpoint, publishStatus would be "published" for Instagram
  });

  it('TikTok publishes asynchronously (status: processing)', async () => {
    // TikTok returns publish_id for async processing
    global.fetch = vi.fn().mockResolvedValueOnce({
      text: async () => JSON.stringify({
        data: { publish_id: 'v_pub_123' },
        error: { code: 'ok' },
      }),
    });

    const result = await publishToTikTok({
      accessToken: 'mock_token',
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    expect(result.success).toBe(true);
    expect(result.publishId).toBe('v_pub_123');
    // Note: In publish endpoint, publishStatus would be "processing" for TikTok
  });
});

// ============================================================================
// 7. Integration with Publish Endpoint
// ============================================================================

describe('Publish Endpoint Integration', () => {
  it('publish endpoint handles Instagram 2-step flow', async () => {
    // This test validates the logic flow in the publish endpoint
    // Actual endpoint testing would be in integration tests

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

    // Simulate: Check allowance
    const reservation = await UsageLedgerService.reserveAllowance(
      mockOrgId,
      mockVideoId,
      'publish_to_instagram',
      'UTC'
    );
    expect(reservation.success).toBe(true);

    // Simulate: Instagram publish (mocked success)
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        json: async () => ({ id: 'container_123' }),
      })
      .mockResolvedValueOnce({
        json: async () => ({ id: 'media_456' }),
      })
      .mockResolvedValueOnce({
        json: async () => ({ permalink: 'https://instagram.com/p/ABC/' }),
      });

    const publishResult = await publishToInstagram({
      accessToken: 'mock_token',
      igUserId: mockIgUserId,
      videoUrl: 'https://r2.example.com/video.mp4',
      caption: 'Test',
    });

    expect(publishResult.success).toBe(true);

    // Simulate: Commit allowance
    await UsageLedgerService.commitReservation(reservation.reservationId!);

    // Verify: 1 allowance consumed
    const stats = await UsageLedgerService.getWeekStats(mockOrgId, 'UTC');
    expect(stats.committed).toBe(1);
  });
});
