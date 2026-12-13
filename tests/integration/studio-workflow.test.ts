/**
 * Phase 6: Studio Workflow Integration Tests
 * 
 * End-to-end tests for studio project creation, editing, and export workflows
 * with EntitlementService and UsageLedgerService integration.
 */

import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { prisma } from "@/db/client";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";

describe("Studio Workflow Integration", () => {
  const testOrgId = "org_workflow_test";
  const testUserId = "user_workflow_test";
  const testAssetId = crypto.randomUUID();

  beforeEach(async () => {
    // Clean up test data
    await prisma.usageReservation.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.videoProject.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.reactionAsset.deleteMany({ where: { id: testAssetId } });
    await prisma.video.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.renderJob.deleteMany({ where: { organizationId: testOrgId } });
  });

  afterEach(async () => {
    await prisma.usageReservation.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.videoProject.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.reactionAsset.deleteMany({ where: { id: testAssetId } });
    await prisma.video.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.renderJob.deleteMany({ where: { organizationId: testOrgId } });
  });

  describe("Full Lifetime User Workflow", () => {
    it("completes create → edit → export workflow successfully", async () => {
      // 1. User purchases Lifetime ($149.99)
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
        },
      });

      // 2. User browses library and finds launch pool clip
      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Excited Reaction",
          originalKey: "original/excited.mp4",
          previewKey: "preview/excited-preview.mp4",
          thumbnailKey: "thumbnail/excited-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "launch",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // 3. User creates project (simulates POST /api/v1/projects)
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlementCheck.hasLibraryAccess).toBe(true);
      expect(entitlementCheck.weeklyAllowance.limit).toBe(50);
      expect(entitlementCheck.weeklyAllowance.remaining).toBe(50);

      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);
      expect(assetAccess.canAccess).toBe(true);

      const project = await prisma.videoProject.create({
        data: {
          organizationId: testOrgId,
          createdById: testUserId,
          type: "reaction",
          title: "My First Video",
          aspectRatio: "9:16",
          width: 1080,
          height: 1920,
          durationMs: 5000,
          sourceAssetId: testAssetId,
          document: {
            schemaVersion: 1,
            elements: [],
          },
        },
      });

      // 4. User adds text layers (simulates PATCH /api/v1/projects/:id)
      const updatedProject = await prisma.videoProject.update({
        where: { id: project.id },
        data: {
          document: {
            schemaVersion: 2,
            elements: [
              {
                id: crypto.randomUUID(),
                type: "text",
                content: "Check this out!",
                startMs: 0,
                endMs: 3000,
                position: { x: 0.5, y: 0.3 },
                animation: "fade",
                style: {
                  fontSize: 72,
                  color: "#FFFFFF",
                  align: "center",
                  weight: "bold",
                },
              },
              {
                id: crypto.randomUUID(),
                type: "text",
                content: "Amazing product",
                startMs: 2000,
                endMs: 5000,
                position: { x: 0.5, y: 0.6 },
                animation: "slide_up",
                style: {
                  fontSize: 64,
                  color: "#FFEB3B",
                  align: "center",
                  weight: "bold",
                  background: "#000000",
                },
              },
            ],
            captions: [],
          },
        },
      });

      expect(updatedProject.document).toHaveProperty("elements");
      expect((updatedProject.document as any).elements).toHaveLength(2);

      // 5. User exports video (simulates POST /api/v1/projects/:id/export)
      const videoId = crypto.randomUUID();
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId,
        "export_reaction_video",
        "UTC"
      );

      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(49);

      // 6. Render job succeeds → Allowance committed
      await prisma.usageReservation.update({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId,
          },
        },
        data: {
          status: "committed",
          committedAt: new Date(),
        },
      });

      // 7. Verify final state
      const finalEntitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(finalEntitlement.weeklyAllowance.remaining).toBe(49);
      expect(finalEntitlement.weeklyAllowance.limit).toBe(50);
    });
  });

  describe("Full Monthly User Workflow", () => {
    it("completes workflow then blocks after subscription expires", async () => {
      // 1. User subscribes Monthly ($50/mo)
      const subscriptionEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "monthly",
          productId: "prod_monthly",
          productPrice: 5000,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
          expiresAt: subscriptionEnd,
        },
      });

      // 2. Create subscriber pool asset
      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Premium Subscriber Clip",
          originalKey: "original/premium.mp4",
          previewKey: "preview/premium-preview.mp4",
          thumbnailKey: "thumbnail/premium-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "subscriber",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // 3. User creates and exports project successfully
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlementCheck.hasLibraryAccess).toBe(true);
      expect(entitlementCheck.planType).toBe("monthly");
      expect(entitlementCheck.weeklyAllowance.limit).toBe(100);

      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);
      expect(assetAccess.canAccess).toBe(true);

      const project = await prisma.videoProject.create({
        data: {
          organizationId: testOrgId,
          createdById: testUserId,
          type: "reaction",
          title: "Monthly Subscriber Video",
          aspectRatio: "9:16",
          width: 1080,
          height: 1920,
          durationMs: 5000,
          sourceAssetId: testAssetId,
          document: {
            schemaVersion: 1,
            elements: [],
          },
        },
      });

      const videoId = crypto.randomUUID();
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId,
        "export_reaction_video",
        "UTC"
      );
      expect(reservation.success).toBe(true);

      // 4. Subscription expires (simulate time passing)
      await prisma.commercialEntitlement.update({
        where: {
          organizationId_type_releaseBatchId: {
            organizationId: testOrgId,
            type: "monthly",
            releaseBatchId: null,
          },
        },
        data: {
          expiresAt: new Date(Date.now() - 1000), // Expired 1 second ago
        },
      });

      // 5. User tries to load old project → Blocked
      const expiredAssetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);
      expect(expiredAssetAccess.canAccess).toBe(false);
      expect(expiredAssetAccess.reason).toContain("subscription");

      // 6. User tries to export → Blocked
      const expiredEntitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(expiredEntitlement.hasLibraryAccess).toBe(false);
      expect(expiredEntitlement.planType).toBe("free");
    });
  });

  describe("Allowance Exhaustion Workflow", () => {
    it("blocks 51st export for Lifetime user and shows clear error", async () => {
      // 1. Create Lifetime user
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
        },
      });

      // 2. User exports 50 videos (Lifetime limit)
      const videoIds: string[] = [];
      for (let i = 0; i < 50; i++) {
        const videoId = crypto.randomUUID();
        videoIds.push(videoId);
        const reservation = await UsageLedgerService.reserveAllowance(
          testOrgId,
          videoId,
          "export_reaction_video",
          "UTC"
        );
        expect(reservation.success).toBe(true);
      }

      // 3. Check allowance status
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyAllowance.remaining).toBe(0);
      expect(entitlement.weeklyAllowance.limit).toBe(50);
      expect(entitlement.weeklyAllowance.resetDate).toBeInstanceOf(Date);

      // 4. Try 51st export → Should fail with clear message
      const videoId = crypto.randomUUID();
      const failedReservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId,
        "export_reaction_video",
        "UTC"
      );

      expect(failedReservation.success).toBe(false);
      expect(failedReservation.error).toContain("Weekly allowance");
      expect(failedReservation.remaining).toBe(0);

      // 5. Verify reset date is set correctly (next Monday UTC)
      const resetDate = entitlement.weeklyAllowance.resetDate;
      expect(resetDate.getUTCDay()).toBe(1); // Monday
      expect(resetDate.getTime()).toBeGreaterThan(Date.now());
    });

    it("allows export again after weekly reset", async () => {
      // Note: This test simulates time passage by directly manipulating week boundaries
      // In production, UsageLedgerService.reserveAllowance() automatically handles this

      // 1. Create Lifetime user
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
        },
      });

      // 2. Create reservation from "last week" (simulated)
      const lastWeek = new Date();
      lastWeek.setDate(lastWeek.getDate() - 7);
      
      const oldVideoId = crypto.randomUUID();
      await prisma.usageReservation.create({
        data: {
          organizationId: testOrgId,
          videoId: oldVideoId,
          reason: "export_reaction_video",
          status: "committed",
          week: new Date(lastWeek.setDate(lastWeek.getDate() - lastWeek.getDay() + 1)), // Last Monday
          reservedAt: lastWeek,
          committedAt: lastWeek,
        },
      });

      // 3. Try export in "current week" → Should succeed (old reservation doesn't count)
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyAllowance.remaining).toBe(50); // Full allowance

      const videoId = crypto.randomUUID();
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId,
        "export_reaction_video",
        "UTC"
      );

      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(49);
    });
  });

  describe("Shared Allowance Workflow (Export + Publish)", () => {
    it("uses same videoId for export and publish to avoid double charge", async () => {
      // This test verifies idempotency - critical for Phase 8 (Social Publishing)

      // 1. Create Lifetime user
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
        },
      });

      // 2. Export video → Consumes 1 allowance
      const videoId = crypto.randomUUID(); // Same ID will be used for publish
      const exportReservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId,
        "export_reaction_video",
        "UTC"
      );

      expect(exportReservation.success).toBe(true);
      expect(exportReservation.remaining).toBe(49);

      // 3. Render completes → Commit allowance
      await prisma.usageReservation.update({
        where: {
          organizationId_videoId: {
            organizationId: testOrgId,
            videoId,
          },
        },
        data: {
          status: "committed",
          committedAt: new Date(),
        },
      });

      // 4. User publishes same video to TikTok → Should NOT consume another allowance
      // (In Phase 8, social publish will use same videoId)
      const publishReservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId, // Same videoId
        "publish_to_tiktok",
        "UTC"
      );

      // Should fail because videoId already reserved (idempotent protection)
      expect(publishReservation.success).toBe(false);

      // 5. Verify allowance still at 49 (not 48)
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyAllowance.remaining).toBe(49);

      // This confirms shared allowance: Export + Publish = 1 charge, not 2
    });
  });

  describe("Failed Export Recovery", () => {
    it("releases allowance when render fails", async () => {
      // 1. Create Lifetime user
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
        },
      });

      // 2. Export video → Reserves allowance
      const videoId = crypto.randomUUID();
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        videoId,
        "export_reaction_video",
        "UTC"
      );

      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(49);

      // 3. Render fails → Release allowance
      const release = await UsageLedgerService.releaseAllowance(testOrgId, videoId);
      expect(release.success).toBe(true);

      // 4. Verify allowance returned to 50
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlement.weeklyAllowance.remaining).toBe(50);

      // 5. User can try export again
      const retryReservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        crypto.randomUUID(),
        "export_reaction_video",
        "UTC"
      );

      expect(retryReservation.success).toBe(true);
      expect(retryReservation.remaining).toBe(49);
    });
  });

  describe("Content Pack Workflow", () => {
    it("allows export from purchased content pack asset", async () => {
      // 1. User purchases content pack ($30)
      const batchId = crypto.randomUUID();
      await prisma.releaseBatch.create({
        data: {
          id: batchId,
          title: "Creator Pack Vol. 1",
          slug: "creator-pack-vol-1",
          releaseDate: new Date(),
          status: "published",
        },
      });

      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "content_pack",
          productId: "prod_pack_creator_vol1",
          productPrice: 3000,
          grantedAt: new Date(),
          grantedBy: "polar_webhook",
          releaseBatchId: batchId,
        },
      });

      // 2. Create pack asset
      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Creator Pack Reaction",
          originalKey: "original/creator-pack.mp4",
          previewKey: "preview/creator-pack-preview.mp4",
          thumbnailKey: "thumbnail/creator-pack-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "batch",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      await prisma.releaseBatchAsset.create({
        data: {
          batchId,
          assetId: testAssetId,
        },
      });

      // 3. Check access (should work even without Lifetime/Monthly)
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      expect(entitlementCheck.hasLibraryAccess).toBe(false); // No library access
      expect(entitlementCheck.contentPacks.length).toBe(1);

      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);
      expect(assetAccess.canAccess).toBe(true); // But can access pack asset

      // 4. Create project and export (content pack users don't use weekly allowance)
      const project = await prisma.videoProject.create({
        data: {
          organizationId: testOrgId,
          createdById: testUserId,
          type: "reaction",
          title: "Pack Video",
          aspectRatio: "9:16",
          width: 1080,
          height: 1920,
          durationMs: 5000,
          sourceAssetId: testAssetId,
          document: {
            schemaVersion: 1,
            elements: [],
          },
        },
      });

      // Note: Content pack users don't have weekly allowance (limit = 0)
      expect(entitlementCheck.weeklyAllowance.limit).toBe(0);
      
      // They would use legacy credit system for export (not tested here)
    });
  });
});
