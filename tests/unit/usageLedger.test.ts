/**
 * UsageLedgerService Unit Tests
 * 
 * Tests the weekly allowance reservation system:
 * - Reserve → Commit on success
 * - Reserve → Release on failure
 * - Idempotent reservations per videoId
 * - Shared allowance (export + publish = 1 charge)
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { UsageLedgerService } from '@/lib/services/UsageLedgerService';
import { EntitlementService } from '@/lib/services/EntitlementService';
import { prisma } from '@/lib/db/prisma';
import {
  EntitlementKind,
  CommercialEntitlementStatus,
  UsageReservationStatus,
} from '@prisma/client';

describe('UsageLedgerService', () => {
  let testOrgId: string;

  beforeEach(async () => {
    // Create test organization with lifetime plan
    const org = await prisma.organization.create({
      data: {
        name: 'Test Org',
        slug: `test-org-${Date.now()}`,
        billingEmail: 'test@example.com',
      },
    });
    testOrgId = org.id;

    // Grant lifetime entitlement (50/week)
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
  });

  afterEach(async () => {
    // Cleanup
    await prisma.usageReservation.deleteMany({
      where: { organizationId: testOrgId },
    });
    await prisma.commercialEntitlement.deleteMany({
      where: { organizationId: testOrgId },
    });
    await prisma.organization.deleteMany({
      where: { id: testOrgId },
    });
  });

  describe('Reserve Allowance', () => {
    it('should reserve allowance successfully', async () => {
      const result = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      expect(result.success).toBe(true);
      expect(result.reservationId).toBeDefined();
      expect(result.remaining).toBe(49);
    });

    it('should be idempotent for same videoId', async () => {
      const first = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      const second = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      expect(first.success).toBe(true);
      expect(second.success).toBe(true);
      expect(first.reservationId).toBe(second.reservationId);

      // Should only have 1 reservation
      const count = await prisma.usageReservation.count({
        where: { organizationId: testOrgId },
      });
      expect(count).toBe(1);
    });

    it('should reject when allowance exhausted', async () => {
      // Use up all 50 allowances
      const promises = [];
      for (let i = 0; i < 50; i++) {
        promises.push(
          UsageLedgerService.reserveAllowance(
            testOrgId,
            `video-${i}`,
            'export'
          )
        );
      }
      await Promise.all(promises);

      // Commit all
      const reservations = await prisma.usageReservation.findMany({
        where: { organizationId: testOrgId },
      });
      for (const res of reservations) {
        await UsageLedgerService.commitReservation(res.id);
      }

      // 51st should fail
      const result = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-51',
        'export'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('exhausted');
      expect(result.remaining).toBe(0);
    });

    it('should reject without active plan', async () => {
      // Create org without plan
      const noPlanOrg = await prisma.organization.create({
        data: {
          name: 'No Plan Org',
          slug: `no-plan-org-${Date.now()}`,
          billingEmail: 'noplan@example.com',
        },
      });

      const result = await UsageLedgerService.reserveAllowance(
        noPlanOrg.id,
        'video-1',
        'export'
      );

      expect(result.success).toBe(false);
      expect(result.error).toContain('plan');

      // Cleanup
      await prisma.organization.delete({ where: { id: noPlanOrg.id } });
    });
  });

  describe('Commit Reservation', () => {
    it('should commit reservation successfully', async () => {
      const reserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      const commit = await UsageLedgerService.commitReservation(
        reserve.reservationId!
      );

      expect(commit.success).toBe(true);

      const reservation = await prisma.usageReservation.findUnique({
        where: { id: reserve.reservationId },
      });
      expect(reservation?.status).toBe(UsageReservationStatus.committed);
    });

    it('should be idempotent', async () => {
      const reserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      const first = await UsageLedgerService.commitReservation(
        reserve.reservationId!
      );
      const second = await UsageLedgerService.commitReservation(
        reserve.reservationId!
      );

      expect(first.success).toBe(true);
      expect(second.success).toBe(true);
    });

    it('should not allow release after commit', async () => {
      const reserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      await UsageLedgerService.commitReservation(reserve.reservationId!);

      const release = await UsageLedgerService.releaseReservation(
        reserve.reservationId!
      );

      expect(release.success).toBe(false);
      expect(release.error).toContain('committed');
    });
  });

  describe('Release Reservation', () => {
    it('should release reservation successfully', async () => {
      const reserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      const release = await UsageLedgerService.releaseReservation(
        reserve.reservationId!
      );

      expect(release.success).toBe(true);

      const reservation = await prisma.usageReservation.findUnique({
        where: { id: reserve.reservationId },
      });
      expect(reservation?.status).toBe(UsageReservationStatus.released);
    });

    it('should restore allowance after release', async () => {
      const reserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );

      await UsageLedgerService.releaseReservation(reserve.reservationId!);

      const remaining = await UsageLedgerService.getRemainingAllowance(testOrgId);
      expect(remaining).toBe(50); // Back to full
    });
  });

  describe('Shared Allowance (Export + Publish)', () => {
    it('should not double-charge for export then publish', async () => {
      // Export
      const exportReserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );
      await UsageLedgerService.commitReservation(exportReserve.reservationId!);

      expect(exportReserve.remaining).toBe(49);

      // Publish same video
      const publishReserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'publish'
      );

      // Should return same reservation
      expect(publishReserve.success).toBe(true);
      expect(publishReserve.reservationId).toBe(exportReserve.reservationId);
      expect(publishReserve.remaining).toBe(49); // Still 49, not 48

      // Verify only 1 committed reservation
      const count = await prisma.usageReservation.count({
        where: {
          organizationId: testOrgId,
          status: UsageReservationStatus.committed,
        },
      });
      expect(count).toBe(1);
    });

    it('should check if video has committed allowance', async () => {
      const reserve = await UsageLedgerService.reserveAllowance(
        testOrgId,
        'video-1',
        'export'
      );
      await UsageLedgerService.commitReservation(reserve.reservationId!);

      const hasCommitted = await UsageLedgerService.hasCommittedAllowance(
        testOrgId,
        'video-1'
      );

      expect(hasCommitted).toBe(true);
    });
  });

  describe('Concurrent Reservations', () => {
    it('should handle concurrent reservations safely', async () => {
      // Simulate 5 concurrent export requests
      const promises = Array.from({ length: 5 }, (_, i) =>
        UsageLedgerService.reserveAllowance(
          testOrgId,
          `video-${i}`,
          'export'
        )
      );

      const results = await Promise.all(promises);

      // All should succeed
      results.forEach((r) => expect(r.success).toBe(true));

      // All should have unique reservation IDs
      const ids = results.map((r) => r.reservationId);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(5);

      // Remaining should decrease correctly
      const finalRemaining = results[results.length - 1].remaining;
      expect(finalRemaining).toBeLessThanOrEqual(45);
    });
  });

  describe('Week Statistics', () => {
    it('should calculate week stats correctly', async () => {
      // Create various reservations
      await prisma.usageReservation.createMany({
        data: [
          {
            organizationId: testOrgId,
            videoId: 'video-1',
            weekKey: '2024-W51',
            status: UsageReservationStatus.reserved,
            reason: 'export',
          },
          {
            organizationId: testOrgId,
            videoId: 'video-2',
            weekKey: '2024-W51',
            status: UsageReservationStatus.committed,
            reason: 'export',
          },
          {
            organizationId: testOrgId,
            videoId: 'video-3',
            weekKey: '2024-W51',
            status: UsageReservationStatus.committed,
            reason: 'publish',
          },
          {
            organizationId: testOrgId,
            videoId: 'video-4',
            weekKey: '2024-W51',
            status: UsageReservationStatus.released,
            reason: 'export',
          },
        ],
      });

      const stats = await UsageLedgerService.getWeekStats(testOrgId);

      expect(stats.reserved).toBe(1);
      expect(stats.committed).toBe(2);
      expect(stats.released).toBe(1);
      expect(stats.total).toBe(3); // reserved + committed
    });
  });
});
