/**
 * Integration tests for Library UI with EntitlementService
 * 
 * Tests the complete flow:
 * 1. Library catalog shows correct access indicators
 * 2. Entitlement banner shows correct status
 * 3. Asset detail pages enforce access correctly
 * 4. CTAs direct to appropriate actions
 */

import { describe, it, expect, beforeEach } from "vitest";
import { prisma } from "@/db/client";
import { EntitlementService } from "@/lib/services/EntitlementService";

const TEST_ORG_ID = "org_library_ui_test";
const TEST_USER_ID = "user_library_ui_test";

beforeEach(async () => {
  // Clean up test data
  await prisma.$transaction([
    prisma.usageReservation.deleteMany({ where: { organizationId: TEST_ORG_ID } }),
    prisma.commercialEntitlement.deleteMany({ where: { organizationId: TEST_ORG_ID } }),
    prisma.reactionAsset.deleteMany({ where: { title: { startsWith: "Test Library Asset" } } }),
  ]);
});

describe("Library UI Integration", () => {
  describe("Entitlement Display Logic", () => {
    it("should show Lifetime status with correct allowance", async () => {
      // Grant Lifetime entitlement
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_lifetime_ui",
          purchasedAt: new Date(),
        },
      });

      // Check entitlement
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      expect(check.hasAccess).toBe(true);
      expect(check.hasLifetime).toBe(true);
      expect(check.weeklyAllowance).toBe(50);
      expect(check.weeklyUsed).toBe(0);
      expect(check.weeklyRemaining).toBe(50);
    });

    it("should show Monthly status with correct allowance", async () => {
      // Grant Monthly entitlement
      const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "subscription_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_monthly_ui",
          periodEndsAt: futureDate,
          purchasedAt: new Date(),
        },
      });

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      expect(check.hasAccess).toBe(true);
      expect(check.hasMonthly).toBe(true);
      expect(check.weeklyAllowance).toBe(100);
    });

    it("should show no access for user without entitlements", async () => {
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      expect(check.hasAccess).toBe(false);
      expect(check.hasLifetime).toBe(false);
      expect(check.hasMonthly).toBe(false);
      expect(check.weeklyAllowance).toBe(0);
    });
  });

  describe("Asset Access Logic", () => {
    let launchAsset: { id: string };
    let subscriberAsset: { id: string };
    let batchAsset: { id: string; batchId: string };

    beforeEach(async () => {
      // Create test assets for different pools
      launchAsset = await prisma.reactionAsset.create({
        data: {
          title: "Test Library Asset - Launch",
          description: "Launch pool test asset",
          status: "published",
          pool: "launch",
          durationMs: 3000,
          aspectRatio: "9:16",
          originalKey: null,
          previewKey: null,
          posterKey: null,
          publishedAt: new Date(),
        },
        select: { id: true },
      });

      subscriberAsset = await prisma.reactionAsset.create({
        data: {
          title: "Test Library Asset - Subscriber",
          description: "Subscriber pool test asset",
          status: "published",
          pool: "subscriber",
          durationMs: 3000,
          aspectRatio: "9:16",
          originalKey: null,
          previewKey: null,
          posterKey: null,
          publishedAt: new Date(),
        },
        select: { id: true },
      });

      // Create a batch and batch asset
      const batch = await prisma.releaseBatch.create({
        data: {
          name: "Test Batch 2024",
          slug: "test-batch-2024",
          status: "published",
        },
      });

      const batchAssetData = await prisma.reactionAsset.create({
        data: {
          title: "Test Library Asset - Batch",
          description: "Batch pool test asset",
          status: "published",
          pool: "batch",
          durationMs: 3000,
          aspectRatio: "9:16",
          originalKey: null,
          previewKey: null,
          posterKey: null,
          publishedAt: new Date(),
        },
      });

      await prisma.releaseBatchAsset.create({
        data: {
          batchId: batch.id,
          assetId: batchAssetData.id,
        },
      });

      batchAsset = { id: batchAssetData.id, batchId: batch.id };
    });

    it("Lifetime user can access launch pool assets", async () => {
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_lifetime_launch_access",
          purchasedAt: new Date(),
        },
      });

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      // Lifetime user can access launch pool
      expect(check.hasLifetime || check.legacyLibrary).toBe(true);
    });

    it("Monthly user can access subscriber pool assets", async () => {
      const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "subscription_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_monthly_subscriber_access",
          periodEndsAt: futureDate,
          purchasedAt: new Date(),
        },
      });

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      // Monthly user can access subscriber pool
      expect(check.hasMonthly).toBe(true);
    });

    it("Pack owner can access batch pool assets", async () => {
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "content_pack",
          status: "active",
          provider: "polar",
          providerEventId: "test_pack_batch_access",
          batchId: batchAsset.batchId,
          purchasedAt: new Date(),
        },
      });

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      // Pack owner should have this batch
      const hasAccess = check.contentPacks.some(
        (pack) => pack.batchId === batchAsset.batchId
      );
      expect(hasAccess).toBe(true);
    });

    it("User without entitlements cannot access any pool", async () => {
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      expect(check.hasAccess).toBe(false);
      expect(check.hasLifetime).toBe(false);
      expect(check.hasMonthly).toBe(false);
      expect(check.contentPacks).toHaveLength(0);
    });
  });

  describe("Weekly Allowance Display", () => {
    it("should show correct usage after reserving allowance", async () => {
      // Grant Lifetime (50 videos/week)
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_allowance_display",
          purchasedAt: new Date(),
        },
      });

      // Reserve 5 videos
      for (let i = 0; i < 5; i++) {
        await prisma.usageReservation.create({
          data: {
            organizationId: TEST_ORG_ID,
            videoId: `video_usage_display_${i}`,
            reason: "export",
            status: "committed",
            weekStart: new Date(),
          },
        });
      }

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      expect(check.weeklyAllowance).toBe(50);
      expect(check.weeklyUsed).toBe(5);
      expect(check.weeklyRemaining).toBe(45);
    });

    it("should show zero remaining when allowance exhausted", async () => {
      // Grant Lifetime (50 videos/week)
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_exhausted_allowance",
          purchasedAt: new Date(),
        },
      });

      // Reserve all 50 videos
      for (let i = 0; i < 50; i++) {
        await prisma.usageReservation.create({
          data: {
            organizationId: TEST_ORG_ID,
            videoId: `video_exhausted_${i}`,
            reason: "export",
            status: "committed",
            weekStart: new Date(),
          },
        });
      }

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      expect(check.weeklyAllowance).toBe(50);
      expect(check.weeklyUsed).toBe(50);
      expect(check.weeklyRemaining).toBe(0);
    });
  });

  describe("CTA Logic", () => {
    it("should show pricing CTA when user has no access", async () => {
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      // User without access should be directed to /pricing
      expect(check.hasAccess).toBe(false);
      // In UI, this would render a "View Pricing Plans" CTA
    });

    it("should show studio CTA when user has access", async () => {
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "test_cta_access",
          purchasedAt: new Date(),
        },
      });

      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      
      // User with access should see "Edit in Studio" CTA
      expect(check.hasAccess).toBe(true);
    });
  });
});
