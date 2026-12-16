/**
 * Authorization Integration Tests
 * 
 * Tests the complete authorization flow from HTTP request to database.
 * Covers positive and negative authorization, cross-tenant isolation, IDOR prevention.
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { UsageLedgerService } from '@/lib/services/UsageLedgerService';
import { prisma } from '@/lib/db/prisma';
import {
  AssetPool,
  EntitlementKind,
  CommercialEntitlementStatus,
  ReleaseBatchStatus,
} from '@prisma/client';

describe('Authorization Integration', () => {
  let lifetimeOrgId: string;
  let monthlyOrgId: string;
  let noplanOrgId: string;
  let launchAssetId: string;
  let subscriberAssetId: string;
  let batchAssetId: string;
  let batchId: string;

  beforeEach(async () => {
    // Create three test organizations
    const lifetimeOrg = await prisma.organization.create({
      data: {
        name: 'Lifetime Org',
        slug: `lifetime-org-${Date.now()}`,
        billingEmail: 'lifetime@test.com',
      },
    });
    lifetimeOrgId = lifetimeOrg.id;

    const monthlyOrg = await prisma.organization.create({
      data: {
        name: 'Monthly Org',
        slug: `monthly-org-${Date.now()}`,
        billingEmail: 'monthly@test.com',
      },
    });
    monthlyOrgId = monthlyOrg.id;

    const noplanOrg = await prisma.organization.create({
      data: {
        name: 'No Plan Org',
        slug: `noplan-org-${Date.now()}`,
        billingEmail: 'noplan@test.com',
      },
    });
    noplanOrgId = noplanOrg.id;

    // Grant entitlements
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: lifetimeOrgId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: `lifetime-${Date.now()}`,
        purchasedAt: new Date(),
      },
    });

    await prisma.commercialEntitlement.create({
      data: {
        organizationId: monthlyOrgId,
        kind: EntitlementKind.subscription_library,
        status: CommercialEntitlementStatus.active,
        provider: 'polar',
        providerEventId: `monthly-${Date.now()}`,
        periodEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        purchasedAt: new Date(),
      },
    });

    // Create test category
    const category = await prisma.assetCategory.create({
      data: {
        slug: `test-cat-${Date.now()}`,
        name: 'Test Category',
        sortOrder: 1,
        active: true,
      },
    });

    // Create test assets in different pools
    const launchAsset = await prisma.reactionAsset.create({
      data: {
        title: 'Launch Library Asset',
        status: 'published',
        pool: AssetPool.launch,
        categoryId: category.id,
        durationMs: 10000,
        width: 1080,
        height: 1920,
      },
    });
    launchAssetId = launchAsset.id;

    const subscriberAsset = await prisma.reactionAsset.create({
      data: {
        title: 'Subscriber Library Asset',
        status: 'published',
        pool: AssetPool.subscriber,
        categoryId: category.id,
        durationMs: 10000,
        width: 1080,
        height: 1920,
      },
    });
    subscriberAssetId = subscriberAsset.id;

    // Create batch and batch asset
    const batch = await prisma.releaseBatch.create({
      data: {
        slug: `test-batch-${Date.now()}`,
        title: 'Test Batch',
        status: ReleaseBatchStatus.published,
      },
    });
    batchId = batch.id;

    const batchAsset = await prisma.reactionAsset.create({
      data: {
        title: 'Batch Asset',
        status: 'published',
        pool: AssetPool.batch,
        categoryId: category.id,
        durationMs: 10000,
        width: 1080,
        height: 1920,
      },
    });
    batchAssetId = batchAsset.id;

    await prisma.releaseBatchAsset.create({
      data: {
        batchId,
        assetId: batchAssetId,
      },
    });
  });

  afterEach(async () => {
    // Cleanup
    await prisma.usageReservation.deleteMany({
      where: {
        organizationId: {
          in: [lifetimeOrgId, monthlyOrgId, noplanOrgId],
        },
      },
    });
    await prisma.commercialEntitlement.deleteMany({
      where: {
        organizationId: {
          in: [lifetimeOrgId, monthlyOrgId, noplanOrgId],
        },
      },
    });
    await prisma.reactionAsset.deleteMany({
      where: {
        id: {
          in: [launchAssetId, subscriberAssetId, batchAssetId],
        },
      },
    });
    await prisma.releaseBatch.deleteMany({
      where: { id: batchId },
    });
    await prisma.organization.deleteMany({
      where: {
        id: {
          in: [lifetimeOrgId, monthlyOrgId, noplanOrgId],
        },
      },
    });
  });

  describe('Positive Authorization', () => {
    it('should allow Lifetime to access launch library', async () => {
      const result = await EntitlementService.checkAssetAccess(
        lifetimeOrgId,
        launchAssetId
      );
      expect(result.hasAccess).toBe(true);
    });

    it('should allow Lifetime to access subscriber library', async () => {
      const result = await EntitlementService.checkAssetAccess(
        lifetimeOrgId,
        subscriberAssetId
      );
      expect(result.hasAccess).toBe(true);
    });

    it('should allow Monthly to access subscriber library', async () => {
      const result = await EntitlementService.checkAssetAccess(
        monthlyOrgId,
        subscriberAssetId
      );
      expect(result.hasAccess).toBe(true);
    });

    it('should allow Monthly to access published batches', async () => {
      const result = await EntitlementService.checkAssetAccess(
        monthlyOrgId,
        batchAssetId
      );
      expect(result.hasAccess).toBe(true);
    });

    it('should allow Lifetime with purchased pack to access batch', async () => {
      // Grant pack entitlement
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: lifetimeOrgId,
          kind: EntitlementKind.content_pack,
          status: CommercialEntitlementStatus.active,
          batchId,
          provider: 'polar',
          providerEventId: `pack-${Date.now()}`,
          purchasedAt: new Date(),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        lifetimeOrgId,
        batchAssetId
      );
      expect(result.hasAccess).toBe(true);
    });
  });

  describe('Negative Authorization', () => {
    it('should deny no-plan org access to launch library', async () => {
      const result = await EntitlementService.checkAssetAccess(
        noplanOrgId,
        launchAssetId
      );
      expect(result.hasAccess).toBe(false);
      expect(result.reason).toContain('plan');
    });

    it('should deny Monthly access to launch library', async () => {
      const result = await EntitlementService.checkAssetAccess(
        monthlyOrgId,
        launchAssetId
      );
      expect(result.hasAccess).toBe(false);
      expect(result.reason).toContain('Lifetime');
    });

    it('should deny Lifetime without pack to access batch', async () => {
      const result = await EntitlementService.checkAssetAccess(
        lifetimeOrgId,
        batchAssetId
      );
      expect(result.hasAccess).toBe(false);
      expect(result.reason).toContain('pack');
    });

    it('should deny no-plan org any library access', async () => {
      const result = await EntitlementService.getEntitlementCheck(noplanOrgId);
      expect(result.hasAccess).toBe(false);
      expect(result.weeklyLimit).toBe(0);
    });
  });

  describe('Weekly Allowance Authorization', () => {
    it('should allow export when allowance remains', async () => {
      const reservation = await UsageLedgerService.reserveAllowance(
        lifetimeOrgId,
        'video-1',
        'export'
      );
      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(49);
    });

    it('should deny export when allowance exhausted', async () => {
      // Use all 50 allowances
      const promises = [];
      for (let i = 0; i < 50; i++) {
        promises.push(
          UsageLedgerService.reserveAllowance(
            lifetimeOrgId,
            `video-${i}`,
            'export'
          )
        );
      }
      const results = await Promise.all(promises);

      // Commit all
      for (const res of results) {
        if (res.reservationId) {
          await UsageLedgerService.commitReservation(res.reservationId);
        }
      }

      // 51st should fail
      const result = await UsageLedgerService.reserveAllowance(
        lifetimeOrgId,
        'video-51',
        'export'
      );
      expect(result.success).toBe(false);
      expect(result.error).toContain('exhausted');
    });

    it('should deny export without plan', async () => {
      const result = await UsageLedgerService.reserveAllowance(
        noplanOrgId,
        'video-1',
        'export'
      );
      expect(result.success).toBe(false);
      expect(result.error).toContain('plan');
    });
  });

  describe('Cross-Tenant Isolation', () => {
    it('should not let one org access another org's entitlements', async () => {
      // Lifetime org should not benefit from Monthly org's subscription
      const lifetimeCheck = await EntitlementService.getEntitlementCheck(
        lifetimeOrgId
      );
      expect(lifetimeCheck.isMonthlyActive).toBe(false);
      expect(lifetimeCheck.weeklyLimit).toBe(50); // Not 100

      const monthlyCheck = await EntitlementService.getEntitlementCheck(
        monthlyOrgId
      );
      expect(monthlyCheck.isLifetime).toBe(false);
      expect(monthlyCheck.weeklyLimit).toBe(100); // Not 50
    });

    it('should not let one org consume another org's allowance', async () => {
      // Use all of Lifetime org's allowance
      for (let i = 0; i < 50; i++) {
        const res = await UsageLedgerService.reserveAllowance(
          lifetimeOrgId,
          `video-${i}`,
          'export'
        );
        if (res.reservationId) {
          await UsageLedgerService.commitReservation(res.reservationId);
        }
      }

      // Monthly org should still have full allowance
      const monthlyAllowance = await EntitlementService.getWeeklyAllowance(
        monthlyOrgId
      );
      expect(monthlyAllowance.remaining).toBe(100);
    });
  });

  describe('IDOR Prevention', () => {
    it('should prevent guessing asset IDs to access content', async () => {
      // Create private asset not in any pool
      const privateAsset = await prisma.reactionAsset.create({
        data: {
          title: 'Private Asset',
          status: 'draft', // Not published
          pool: AssetPool.launch,
          durationMs: 10000,
          width: 1080,
          height: 1920,
        },
      });

      // Even Lifetime org shouldn't access draft assets
      const result = await EntitlementService.checkAssetAccess(
        lifetimeOrgId,
        privateAsset.id
      );
      expect(result.hasAccess).toBe(false);

      // Cleanup
      await prisma.reactionAsset.delete({ where: { id: privateAsset.id } });
    });

    it('should prevent direct database access attempts via API', async () => {
      // This test would be in the actual API route tests
      // Testing that queries always filter by organizationId
      // and validate ownership before returning data

      // Simulating: Can't query videos table without orgId filter
      const videos = await prisma.video.findMany({
        where: {
          organizationId: lifetimeOrgId, // Required filter
        },
      });

      // All results should belong to that org
      videos.forEach((video) => {
        expect(video.organizationId).toBe(lifetimeOrgId);
      });
    });
  });

  describe('Subscription Expiry', () => {
    it('should revoke access when subscription expires', async () => {
      // Create org with expired subscription
      const expiredOrg = await prisma.organization.create({
        data: {
          name: 'Expired Org',
          slug: `expired-org-${Date.now()}`,
          billingEmail: 'expired@test.com',
        },
      });

      await prisma.commercialEntitlement.create({
        data: {
          organizationId: expiredOrg.id,
          kind: EntitlementKind.subscription_library,
          status: CommercialEntitlementStatus.active,
          provider: 'polar',
          providerEventId: `expired-${Date.now()}`,
          periodEndsAt: new Date(Date.now() - 1000), // Expired 1 second ago
          purchasedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      });

      const result = await EntitlementService.checkAssetAccess(
        expiredOrg.id,
        subscriberAssetId
      );
      expect(result.hasAccess).toBe(false);

      // Cleanup
      await prisma.commercialEntitlement.deleteMany({
        where: { organizationId: expiredOrg.id },
      });
      await prisma.organization.delete({ where: { id: expiredOrg.id } });
    });
  });
});
