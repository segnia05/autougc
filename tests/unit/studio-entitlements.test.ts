/**
 * Phase 6: Studio Entitlement Integration Tests
 * 
 * Tests the integration of EntitlementService and UsageLedgerService
 * into the studio project creation, loading, and export workflows.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";
import { prisma } from "@/db/client";

describe("Studio Entitlement Integration", () => {
  const testOrgId = "org_test_studio";
  const testUserId = "user_test_studio";
  const testAssetId = crypto.randomUUID();
  const testVideoId = crypto.randomUUID();

  beforeEach(async () => {
    // Clean up test data
    await prisma.usageReservation.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.videoProject.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.reactionAsset.deleteMany({ where: { id: testAssetId } });
  });

  afterEach(async () => {
    await prisma.usageReservation.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.videoProject.deleteMany({ where: { organizationId: testOrgId } });
    await prisma.reactionAsset.deleteMany({ where: { id: testAssetId } });
  });

  describe("Project Creation Entitlements", () => {
    it("allows Lifetime user to create project with launch pool asset", async () => {
      // Arrange: Create Lifetime entitlement
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      // Create launch pool asset
      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Launch Clip",
          originalKey: "original/test.mp4",
          previewKey: "preview/test-preview.mp4",
          thumbnailKey: "thumbnail/test-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "launch",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // Act
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(entitlementCheck.hasLibraryAccess).toBe(true);
      expect(entitlementCheck.planType).toBe("lifetime");
      expect(assetAccess.canAccess).toBe(true);
    });

    it("allows Monthly user to create project with subscriber pool asset", async () => {
      // Arrange: Create Monthly subscription
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "monthly",
          productId: "prod_monthly",
          productPrice: 5000,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });

      // Create subscriber pool asset
      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Subscriber Clip",
          originalKey: "original/test-sub.mp4",
          previewKey: "preview/test-sub-preview.mp4",
          thumbnailKey: "thumbnail/test-sub-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "subscriber",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // Act
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(entitlementCheck.hasLibraryAccess).toBe(true);
      expect(entitlementCheck.planType).toBe("monthly");
      expect(assetAccess.canAccess).toBe(true);
    });

    it("blocks Free user from creating project", async () => {
      // Arrange: No entitlements (free user)
      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Launch Clip",
          originalKey: "original/test.mp4",
          previewKey: "preview/test-preview.mp4",
          thumbnailKey: "thumbnail/test-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "launch",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // Act
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(entitlementCheck.hasLibraryAccess).toBe(false);
      expect(entitlementCheck.planType).toBe("free");
      expect(assetAccess.canAccess).toBe(false);
      expect(assetAccess.reason).toContain("Library access required");
    });

    it("blocks expired Monthly user from creating project", async () => {
      // Arrange: Expired subscription
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "monthly",
          productId: "prod_monthly",
          productPrice: 5000,
          grantedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          grantedBy: "test_webhook",
          expiresAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // Expired yesterday
        },
      });

      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Subscriber Clip",
          originalKey: "original/test-sub.mp4",
          previewKey: "preview/test-sub-preview.mp4",
          thumbnailKey: "thumbnail/test-sub-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "subscriber",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // Act
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(entitlementCheck.hasLibraryAccess).toBe(false);
      expect(entitlementCheck.planType).toBe("free"); // Expired = free
      expect(assetAccess.canAccess).toBe(false);
    });

    it("allows user with content pack to create project from pack asset", async () => {
      // Arrange: Create content pack entitlement
      const batchId = crypto.randomUUID();
      await prisma.releaseBatch.create({
        data: {
          id: batchId,
          title: "Test Content Pack",
          slug: "test-content-pack",
          releaseDate: new Date(),
          status: "published",
        },
      });

      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "content_pack",
          productId: "prod_pack_test",
          productPrice: 3000,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
          releaseBatchId: batchId,
        },
      });

      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Pack Clip",
          originalKey: "original/test-pack.mp4",
          previewKey: "preview/test-pack-preview.mp4",
          thumbnailKey: "thumbnail/test-pack-thumb.jpg",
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

      // Act
      const entitlementCheck = await EntitlementService.getEntitlementCheck(testOrgId);
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(entitlementCheck.hasLibraryAccess).toBe(false); // No lifetime/monthly
      expect(entitlementCheck.contentPacks.length).toBe(1);
      expect(assetAccess.canAccess).toBe(true); // But can access pack asset
    });

    it("blocks user without pack from accessing pack asset", async () => {
      // Arrange: User has Lifetime but not specific pack
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      const batchId = crypto.randomUUID();
      await prisma.releaseBatch.create({
        data: {
          id: batchId,
          title: "Exclusive Content Pack",
          slug: "exclusive-pack",
          releaseDate: new Date(),
          status: "published",
        },
      });

      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Exclusive Pack Clip",
          originalKey: "original/exclusive.mp4",
          previewKey: "preview/exclusive-preview.mp4",
          thumbnailKey: "thumbnail/exclusive-thumb.jpg",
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

      // Act
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(assetAccess.canAccess).toBe(false);
      expect(assetAccess.reason).toContain("content pack");
    });
  });

  describe("Project Load Entitlements", () => {
    it("allows loading project if org still has access to source asset", async () => {
      // Arrange: Create entitlement and project
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Clip",
          originalKey: "original/test.mp4",
          previewKey: "preview/test-preview.mp4",
          thumbnailKey: "thumbnail/test-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "launch",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      await prisma.videoProject.create({
        data: {
          organizationId: testOrgId,
          createdById: testUserId,
          type: "reaction",
          title: "Test Project",
          aspectRatio: "9:16",
          width: 1080,
          height: 1920,
          durationMs: 5000,
          sourceAssetId: testAssetId,
          document: { schemaVersion: 1, elements: [] },
        },
      });

      // Act
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(assetAccess.canAccess).toBe(true);
    });

    it("blocks loading project if Monthly subscription expired", async () => {
      // Arrange: Expired subscription
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "monthly",
          productId: "prod_monthly",
          productPrice: 5000,
          grantedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
          grantedBy: "test_webhook",
          expiresAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      });

      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Test Subscriber Clip",
          originalKey: "original/test-sub.mp4",
          previewKey: "preview/test-sub-preview.mp4",
          thumbnailKey: "thumbnail/test-sub-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "subscriber",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      await prisma.videoProject.create({
        data: {
          organizationId: testOrgId,
          createdById: testUserId,
          type: "reaction",
          title: "Old Project",
          aspectRatio: "9:16",
          width: 1080,
          height: 1920,
          durationMs: 5000,
          sourceAssetId: testAssetId,
          document: { schemaVersion: 1, elements: [] },
        },
      });

      // Act
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert
      expect(assetAccess.canAccess).toBe(false);
      expect(assetAccess.reason).toContain("subscription");
    });
  });

  describe("Export Allowance", () => {
    it("reserves allowance successfully for Lifetime user", async () => {
      // Arrange
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      // Act
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      // Assert
      expect(entitlement.weeklyAllowance.limit).toBe(50); // Lifetime limit
      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(49);
    });

    it("reserves allowance successfully for Monthly user", async () => {
      // Arrange
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "monthly",
          productId: "prod_monthly",
          productPrice: 5000,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
          expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });

      // Act
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      // Assert
      expect(entitlement.weeklyAllowance.limit).toBe(100); // Monthly limit
      expect(reservation.success).toBe(true);
      expect(reservation.remaining).toBe(99);
    });

    it("blocks export when allowance exhausted", async () => {
      // Arrange: Lifetime user (50/week)
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      // Reserve 50 slots
      for (let i = 0; i < 50; i++) {
        await UsageLedgerService.reserveAllowance(
          testOrgId,
          crypto.randomUUID(),
          "export_reaction_video",
          "UTC"
        );
      }

      // Act: Try 51st export
      const reservation = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      // Assert
      expect(reservation.success).toBe(false);
      expect(reservation.error).toContain("Weekly allowance");
    });

    it("releases allowance on export failure", async () => {
      // Arrange
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      // Act: Release allowance (simulating failed render)
      const result = await UsageLedgerService.releaseAllowance(testOrgId, testVideoId);
      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);

      // Assert
      expect(result.success).toBe(true);
      expect(entitlement.weeklyAllowance.remaining).toBe(50); // Back to full
    });

    it("prevents duplicate allowance reservation for same videoId", async () => {
      // Arrange
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      // Act: Reserve twice with same videoId
      const first = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      const second = await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      const entitlement = await EntitlementService.getEntitlementCheck(testOrgId);

      // Assert: Only one allowance consumed (idempotent)
      expect(first.success).toBe(true);
      expect(second.success).toBe(false); // Duplicate should fail
      expect(entitlement.weeklyAllowance.remaining).toBe(49); // Only 1 consumed
    });
  });

  describe("Cross-Tenant Isolation", () => {
    const otherOrgId = "org_test_other";

    afterEach(async () => {
      await prisma.commercialEntitlement.deleteMany({ where: { organizationId: otherOrgId } });
      await prisma.usageReservation.deleteMany({ where: { organizationId: otherOrgId } });
    });

    it("prevents access to other org's assets", async () => {
      // Arrange: Org A has entitlement, Org B does not
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: otherOrgId,
          grantedToUserId: "user_other",
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
        },
      });

      await prisma.reactionAsset.create({
        data: {
          id: testAssetId,
          title: "Org A Clip",
          originalKey: "original/orga.mp4",
          previewKey: "preview/orga-preview.mp4",
          thumbnailKey: "thumbnail/orga-thumb.jpg",
          durationMs: 5000,
          width: 1080,
          height: 1920,
          aspectRatio: "9:16",
          pool: "launch",
          status: "published",
          uploadedAt: new Date(),
        },
      });

      // Act: Org B tries to access Org A's asset
      const assetAccess = await EntitlementService.checkAssetAccess(testOrgId, testAssetId);

      // Assert: Org B blocked (no entitlement)
      expect(assetAccess.canAccess).toBe(false);
    });

    it("prevents consuming other org's allowance", async () => {
      // Arrange: Both orgs have entitlements
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: testOrgId,
          grantedToUserId: testUserId,
          type: "lifetime",
          productId: "prod_lifetime",
          productPrice: 14999,
          grantedAt: new Date(),
          grantedBy: "test_webhook",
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
          grantedBy: "test_webhook",
        },
      });

      // Org A consumes allowance
      await UsageLedgerService.reserveAllowance(
        testOrgId,
        testVideoId,
        "export_reaction_video",
        "UTC"
      );

      // Act: Check Org B's allowance (should be unaffected)
      const orgBEntitlement = await EntitlementService.getEntitlementCheck(otherOrgId);

      // Assert
      expect(orgBEntitlement.weeklyAllowance.remaining).toBe(50); // Still full
    });
  });
});
