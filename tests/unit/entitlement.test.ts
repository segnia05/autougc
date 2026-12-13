/**
 * EntitlementService Unit Tests
 * 
 * Tests the core business logic for the approved commercial model:
 * - Lifetime: Launch library + 50/week
 * - Monthly: Subscriber library + 100/week + auto new releases
 * - Content Packs: $30 permanent batch access
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { prisma } from '@/lib/db/prisma';
import {
  AssetPool,
  EntitlementKind,
  CommercialEntitlementStatus,
  ReleaseBatchStatus,
} from '@prisma/client';

describe('EntitlementService', () => {
  let testOrgId: string;
  let testAssetId: string;
  let testBatchId: string;

  beforeEach(async () => {
    // Create test organization
    const org = await prisma.organization.create({
      data: {
        name: 'Test Org',
        slug: `test-org-${Date.now()}`,
        billingEmail: 'test@example.com',
      },
    });
    testOrgId = org.id;

    // Create test category
    const category = await prisma.assetCategory.create({
      data: {
        slug: `test-category-${Date.now()}`,
        name: 'Test Category',
        sortOrder: 1,
        active: true,
      },
    });

    // Create test batch
    const batch = await prisma.releaseBatch.create({
      data: {
        slug: `test-batch-${Date.now()}`,
        title: 'Test Batch December 2024',
        status: ReleaseBatchStatus.published,
      },
    });
    testBatchId = batch.id;

    // Create test asset
    const asset = await prisma.reactionAsset.create({
      data: {
        title: 'Test Reaction',
        description: 'Test description',
        status: 'published',
        pool: AssetPool.launch,
        categoryId: category.id,
        durationMs: 10000,
        width: 1080,
        height: 1920,
        aspectRatio: '9:16',
      },
    });
    testAssetId = asset.id;
  });

  afterEach(async () => {
    // Cleanup
    await prisma.commercialEntitlement.deleteMany({
      where: { organizationId: testOrgId },
    });
    await prisma.reactionAsset.deleteMany({
      where: { id: testAssetId },
    });
    await prisma.releaseBatch.deleteMany({
      where: { id: testBatchId },
    });
    await prisma.organization.deleteMany({
      where: { id: testOrgId },
    });
  });

  describe('Lifetime Plan', () => {
    it('should grant access to launch library', async () => {
      // Grant lifetime entitlement
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-lifetime-${Date.now()}`,
          purchasedAt: new Date(),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        testAssetId
      );

      expect(result.hasAccess).toBe(true);
    });

    it('should have 50 weekly allowance', async () => {
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-lifetime-${Date.now()}`,
          purchasedAt: new Date(),
        },
      });

      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyLimit).toBe(50);
      expect(entitlement.isLifetime).toBe(true);
    });

    it('should not access unpurchased content pack', async () => {
      // Create batch asset
      const batchAsset = await prisma.reactionAsset.create({
        data: {
          title: 'Batch Reaction',
          status: 'published',
          pool: AssetPool.batch,
          durationMs: 10000,
          width: 1080,
          height: 1920,
        },
      });

      await prisma.releaseBatchAsset.create({
        data: {
          batchId: testBatchId,
          assetId: batchAsset.id,
        },
      });

      // Grant lifetime (but not pack)
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-lifetime-${Date.now()}`,
          purchasedAt: new Date(),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        batchAsset.id
      );

      expect(result.hasAccess).toBe(false);
      expect(result.reason).toContain('pack');

      // Cleanup
      await prisma.reactionAsset.delete({ where: { id: batchAsset.id } });
    });

    it('should access purchased content pack permanently', async () => {
      // Create batch asset
      const batchAsset = await prisma.reactionAsset.create({
        data: {
          title: 'Batch Reaction',
          status: 'published',
          pool: AssetPool.batch,
          durationMs: 10000,
          width: 1080,
          height: 1920,
        },
      });

      await prisma.releaseBatchAsset.create({
        data: {
          batchId: testBatchId,
          assetId: batchAsset.id,
        },
      });

      // Grant lifetime + pack
      await prisma.commercialEntitlement.createMany({
        data: [
          {
            organizationId: testOrgId,
            kind: EntitlementKind.launch_library,
            status: CommercialEntitlementStatus.active,
            provider: 'polar',
            providerEventId: `test-lifetime-${Date.now()}`,
            purchasedAt: new Date(),
          },
          {
            organizationId: testOrgId,
            kind: EntitlementKind.content_pack,
            status: CommercialEntitlementStatus.active,
            batchId: testBatchId,
            provider: 'polar',
            providerEventId: `test-pack-${Date.now()}`,
            purchasedAt: new Date(),
          },
        ],
      });

      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        batchAsset.id
      );

      expect(result.hasAccess).toBe(true);

      // Cleanup
      await prisma.reactionAsset.delete({ where: { id: batchAsset.id } });
    });
  });

  describe('Monthly Plan', () => {
    it('should grant access to subscriber library', async () => {
      const subscriberAsset = await prisma.reactionAsset.create({
        data: {
          title: 'Subscriber Reaction',
          status: 'published',
          pool: AssetPool.subscriber,
          durationMs: 10000,
          width: 1080,
          height: 1920,
        },
      });

      // Grant active subscription
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.subscription_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-subscription-${Date.now()}`,
          periodEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          purchasedAt: new Date(),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        subscriberAsset.id
      );

      expect(result.hasAccess).toBe(true);

      // Cleanup
      await prisma.reactionAsset.delete({ where: { id: subscriberAsset.id } });
    });

    it('should have 100 weekly allowance', async () => {
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.subscription_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-subscription-${Date.now()}`,
          periodEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          purchasedAt: new Date(),
        },
      });

      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyLimit).toBe(100);
      expect(entitlement.isMonthlyActive).toBe(true);
    });

    it('should auto-access published batches', async () => {
      const batchAsset = await prisma.reactionAsset.create({
        data: {
          title: 'Batch Reaction',
          status: 'published',
          pool: AssetPool.batch,
          durationMs: 10000,
          width: 1080,
          height: 1920,
        },
      });

      await prisma.releaseBatchAsset.create({
        data: {
          batchId: testBatchId,
          assetId: batchAsset.id,
        },
      });

      // Grant active subscription (no pack purchase needed)
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.subscription_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-subscription-${Date.now()}`,
          periodEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          purchasedAt: new Date(),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        batchAsset.id
      );

      expect(result.hasAccess).toBe(true);

      // Cleanup
      await prisma.reactionAsset.delete({ where: { id: batchAsset.id } });
    });

    it('should lose access after subscription expires', async () => {
      const subscriberAsset = await prisma.reactionAsset.create({
        data: {
          title: 'Subscriber Reaction',
          status: 'published',
          pool: AssetPool.subscriber,
          durationMs: 10000,
          width: 1080,
          height: 1920,
        },
      });

      // Grant expired subscription
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.subscription_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-subscription-${Date.now()}`,
          periodEndsAt: new Date(Date.now() - 1000), // Expired 1 second ago
          purchasedAt: new Date(),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        subscriberAsset.id
      );

      expect(result.hasAccess).toBe(false);

      // Cleanup
      await prisma.reactionAsset.delete({ where: { id: subscriberAsset.id } });
    });
  });

  describe('No Plan', () => {
    it('should deny access without plan', async () => {
      const result = await EntitlementService.checkAssetAccess(
        testOrgId,
        testAssetId
      );

      expect(result.hasAccess).toBe(false);
      expect(result.reason).toContain('plan');
    });

    it('should have zero allowance', async () => {
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyLimit).toBe(0);
      expect(entitlement.hasAccess).toBe(false);
    });
  });

  describe('Weekly Allowance', () => {
    it('should calculate remaining allowance correctly', async () => {
      // Grant lifetime
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-lifetime-${Date.now()}`,
          purchasedAt: new Date(),
        },
      });

      const allowance = await EntitlementService.getWeeklyAllowance(testOrgId);
      expect(allowance.limit).toBe(50);
      expect(allowance.remaining).toBe(50);
      expect(allowance.used).toBe(0);
      expect(allowance.weekKey).toMatch(/^\d{4}-W\d{2}$/);
    });

    it('should track committed usage', async () => {
      // Grant lifetime
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          kind: EntitlementKind.launch_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `test-lifetime-${Date.now()}`,
          purchasedAt: new Date(),
        },
      });

      // Create some usage
      const weekKey = '2024-W51';
      await prisma.usageReservation.createMany({
        data: [
          {
            organizationId: testOrgId,
            videoId: 'video-1',
            weekKey,
            status: 'committed',
            reason: 'export',
          },
          {
            organizationId: testOrgId,
            videoId: 'video-2',
            weekKey,
            status: 'committed',
            reason: 'export',
          },
          {
            organizationId: testOrgId,
            videoId: 'video-3',
            weekKey,
            status: 'reserved',
            reason: 'export',
          },
        ],
      });

      const allowance = await EntitlementService.getWeeklyAllowance(testOrgId);
      expect(allowance.used).toBe(2); // Only committed count
      expect(allowance.remaining).toBe(48);
    });
  });
});
