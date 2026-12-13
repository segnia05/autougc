/**
 * Phase 7: Render Allowance Management Tests
 * 
 * Tests the integration of UsageLedgerService with the render worker
 * for proper allowance commit/release based on render success/failure.
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { prisma } from "@/db/client";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";

describe("Render Allowance Management", () => {
  const testOrgId = "org_render_test";
  const testUserId = "user_render_test";
  const testVideoId = crypto.randomUUID();

  beforeEach(async () => {
    // Clean up test data
    await prisma.usageReservation.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.renderJob.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.video.deleteMany({ where: { organizationId: testOrgId } });
  });

  afterEach(async () => {
    await prisma.usageReservation.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.renderJob.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.video.deleteMany({ where: { organizationId: testOrgId } });
  });

  describe("Successful Render Flow", () => {
    it("commits allowance after successful render", async () => {
      // 1. Setup: Create Lifetime entitlement
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Reserve allowance (simulates export endpoint)
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(49);

      // 3. Verify reservation status
      const reserved = await prisma.usageReservation.findUnique({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId: testVideoId
          }
        }
      });

      expect(reserved?.status).toBe("reserved");
      expect(reserved?.committedAt).toBeNull();

      // 4. Commit allowance (simulates successful render)
      const committed = await UsageLedgerService.commitAllowance(
        testOrgId,
        testVideoId
      );

      expect(committed.success).toBe(true);

      // 5. Verify commitment
      const after = await prisma.usageReservation.findUnique({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId: testVideoId
          }
        }
      });

      expect(after?.status).toBe("committed");
      expect(after?.committedAt).toBeInstanceOf(Date);
      expect(after?.releasedAt).toBeNull();

      // 6. Verify allowance still consumed (49 remaining)
      const remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(49);
      expect(remaining.limit).toBe(50);
    });

    it("allows idempotent commit (committing same videoId twice succeeds)", async () => {
      // Setup
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      await UsageLedgerService.reserveAllowance(testOrgId, testVideoId, "export_reaction_video", "UTC");

      // First commit
      const first = await UsageLedgerService.commitAllowance(testOrgId, testVideoId);
      expect(first.success).toBe(true);

      // Second commit (simulates retry or duplicate call)
      const second = await UsageLedgerService.commitAllowance(testOrgId, testVideoId);
      expect(second.success).toBe(true); // Should succeed (idempotent)

      // Verify still only one committed reservation
      const reservations = await prisma.usageReservation.count({
        where: {
          organizationId: testOrgId,
          videoId: testVideoId,
          status: "committed"
        }
      });

      expect(reservations).toBe(1);
    });
  });

  describe("Failed Render Flow", () => {
    it("releases allowance after failed render", async () => {
      // 1. Setup
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Reserve allowance
      await UsageLedgerService.reserveAllowance(testOrgId, testVideoId, "export_reaction_video", "UTC");

      // 3. Verify allowance consumed
      let remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(49);

      // 4. Release allowance (simulates failed render)
      const released = await UsageLedgerService.releaseAllowance(testOrgId, testVideoId);
      expect(released.success).toBe(true);

      // 5. Verify release
      const after = await prisma.usageReservation.findUnique({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId: testVideoId
          }
        }
      });

      expect(after?.status).toBe("released");
      expect(after?.releasedAt).toBeInstanceOf(Date);

      // 6. Verify allowance returned (50 remaining)
      remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(50);
    });

    it("allows idempotent release (releasing same videoId twice succeeds)", async () => {
      // Setup
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      await UsageLedgerService.reserveAllowance(testOrgId, testVideoId, "export_reaction_video", "UTC");

      // First release
      const first = await UsageLedgerService.releaseAllowance(testOrgId, testVideoId);
      expect(first.success).toBe(true);

      // Second release (simulates retry or duplicate call)
      const second = await UsageLedgerService.releaseAllowance(testOrgId, testVideoId);
      expect(second.success).toBe(true); // Should succeed (idempotent)

      // Verify allowance returned
      const remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(50); // Full allowance
    });
  });

  describe("Stale Job Recovery", () => {
    it("releases allowance for stuck jobs", async () => {
      // 1. Setup
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Reserve allowance
      await UsageLedgerService.reserveAllowance(testOrgId, testVideoId, "export_reaction_video", "UTC");

      // 3. Create stale render job (stuck for >15 minutes)
      await prisma.renderJob.create({
        data: {
          id: testVideoId,
          organizationId: testOrgId,
          videoId: testVideoId,
          status: "rendering",
          payload: { kind: "reaction", videoId: testVideoId, orgId: testOrgId },
          createdAt: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
          updatedAt: new Date(Date.now() - 20 * 60 * 1000)
        }
      });

      // 4. Verify allowance consumed
      let remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(49);

      // 5. Release allowance for stale job (simulates failStaleRenderJobs())
      const released = await UsageLedgerService.releaseAllowance(testOrgId, testVideoId);
      expect(released.success).toBe(true);

      // 6. Verify allowance returned
      remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(50);
    });
  });

  describe("Cross-Tenant Isolation", () => {
    const otherOrgId = "org_render_other";

    afterEach(async () => {
      await prisma.commercialEntitlement.deleteMany({ where: { organizationId: otherOrgId } });
      await prisma.usageReservation.deleteMany({ where: { organizationId: otherOrgId } });
    });

    it("prevents consuming other org's allowance", async () => {
      // 1. Setup two orgs with entitlements
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      await prisma.commercialEntitlement.create({
        data: {
          organizationId: otherOrgId,
          grantedToUserId: "user_other",
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Org A reserves and commits allowance
      await UsageLedgerService.reserveAllowance(testOrgId, testVideoId, "export_reaction_video", "UTC");
      await UsageLedgerService.commitAllowance(testOrgId, testVideoId);

      // 3. Verify Org A's allowance consumed
      const orgA = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(orgA.remaining).toBe(49);

      // 4. Verify Org B's allowance unaffected
      const orgB = await UsageLedgerService.getWeeklyAllowance(otherOrgId, "UTC");
      expect(orgB.remaining).toBe(50); // Still full
    });

    it("prevents releasing other org's allowance", async () => {
      // 1. Setup two orgs
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      await prisma.commercialEntitlement.create({
        data: {
          organizationId: otherOrgId,
          grantedToUserId: "user_other",
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Org A reserves allowance
      await UsageLedgerService.reserveAllowance(testOrgId, testVideoId, "export_reaction_video", "UTC");

      // 3. Org B tries to release Org A's allowance (should fail or be scoped)
      const released = await UsageLedgerService.releaseAllowance(otherOrgId, testVideoId);
      expect(released.success).toBe(false); // Should fail (wrong org)

      // 4. Verify Org A's allowance still reserved
      const orgA = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(orgA.remaining).toBe(49); // Still consumed
    });
  });

  describe("Weekly Reset During Render", () => {
    it("commits allowance to correct week even if render completes after reset", async () => {
      // This test verifies that the week boundary is captured at reservation time,
      // not commit time

      // 1. Setup
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Reserve allowance (captures current week)
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      expect(reservation.success).toBe(true);

      // 3. Get reservation week
      const reserved = await prisma.usageReservation.findUnique({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId: testVideoId
          }
        }
      });

      const reservationWeek = reserved?.week;
      expect(reservationWeek).toBeInstanceOf(Date);

      // 4. Commit allowance (even if week changed, commit uses reservation week)
      await UsageLedgerService.commitAllowance(testOrgId, testVideoId);

      // 5. Verify commitment week matches reservation week
      const committed = await prisma.usageReservation.findUnique({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId: testVideoId
          }
        }
      });

      expect(committed?.week.getTime()).toBe(reservationWeek!.getTime());
      expect(committed?.status).toBe("committed");
    });
  });

  describe("Concurrent Renders", () => {
    it("handles concurrent renders without race conditions", async () => {
      // 1. Setup
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test",
        },
      });

      // 2. Reserve two allowances concurrently
      const videoId1 = crypto.randomUUID();
      const videoId2 = crypto.randomUUID();

      const [res1, res2] = await Promise.all([
        UsageLedgerService.reserveAllowance(testOrgId, videoId1, "export_reaction_video", "UTC"),
        UsageLedgerService.reserveAllowance(testOrgId, videoId2, "export_reaction_video", "UTC")
      ]);

      expect(res1.success).toBe(true);
      expect(res2.success).toBe(true);

      // 3. Verify both reservations succeeded
      const remaining = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(remaining.remaining).toBe(48); // 50 - 2 = 48

      // 4. Commit both concurrently
      const [commit1, commit2] = await Promise.all([
        UsageLedgerService.commitAllowance(testOrgId, videoId1),
        UsageLedgerService.commitAllowance(testOrgId, videoId2)
      ]);

      expect(commit1.success).toBe(true);
      expect(commit2.success).toBe(true);

      // 5. Verify final state
      const final = await UsageLedgerService.getWeeklyAllowance(testOrgId, "UTC");
      expect(final.remaining).toBe(48); // Still 48 (committed, not released)
    });
  });
});
