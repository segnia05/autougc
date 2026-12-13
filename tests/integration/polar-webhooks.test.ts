/**
 * Integration tests for Polar webhook processing
 * 
 * Tests the complete flow:
 * 1. Webhook signature validation
 * 2. Idempotency handling via WebhookIdempotencyService
 * 3. Entitlement creation via grantCommercialEntitlement
 * 4. EntitlementService correctly recognizes new entitlements
 * 5. UsageLedgerService can track usage against new entitlements
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { processPolarWebhook } from "@/lib/billing/polarProvider";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { WebhookIdempotencyService } from "@/lib/services/WebhookIdempotencyService";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";
import { prisma } from "@/db/client";
import { Webhook } from "svix";

// Mock environment variables
const MOCK_WEBHOOK_SECRET = "whsec_test_secret_key_for_polar_webhooks";
const MOCK_LIFETIME_PRODUCT_ID = "prod_lifetime_test_123";
const MOCK_MONTHLY_PRODUCT_ID = "prod_monthly_test_456";

// Test organization and event IDs
const TEST_ORG_ID = "org_test_polar_webhook_integration";
const TEST_LIFETIME_EVENT_ID = "evt_lifetime_test_001";
const TEST_MONTHLY_EVENT_ID = "evt_monthly_test_002";
const TEST_PACK_EVENT_ID = "evt_pack_test_003";

beforeEach(() => {
  // Set environment variables
  process.env.POLAR_WEBHOOK_SECRET = MOCK_WEBHOOK_SECRET;
  process.env.POLAR_LIFETIME_PRODUCT_ID = MOCK_LIFETIME_PRODUCT_ID;
  process.env.POLAR_MONTHLY_PRODUCT_ID = MOCK_MONTHLY_PRODUCT_ID;

  // Clean up test data
  return prisma.$transaction([
    prisma.usageReservation.deleteMany({ where: { organizationId: TEST_ORG_ID } }),
    prisma.commercialEntitlement.deleteMany({ where: { organizationId: TEST_ORG_ID } }),
    prisma.webhookEvent.deleteMany({ where: { eventId: { in: [TEST_LIFETIME_EVENT_ID, TEST_MONTHLY_EVENT_ID, TEST_PACK_EVENT_ID] } } }),
  ]);
});

describe("Polar Webhook Integration", () => {
  describe("Signature validation", () => {
    it("should reject webhooks without webhook-id header", async () => {
      const result = await processPolarWebhook("", {
        "webhook-id": null,
        "webhook-timestamp": "123456789",
        "webhook-signature": "v1,sig",
      });

      expect(result.handled).toBe(false);
      expect(result.error).toContain("Missing required Svix webhook headers");
    });

    it("should reject webhooks without webhook-signature header", async () => {
      const result = await processPolarWebhook("", {
        "webhook-id": "evt_test",
        "webhook-timestamp": "123456789",
        "webhook-signature": null,
      });

      expect(result.handled).toBe(false);
      expect(result.error).toContain("Missing required Svix webhook headers");
    });

    it("should reject webhooks with invalid signature", async () => {
      const payload = JSON.stringify({
        type: "order.paid",
        data: { id: "order_123", product_id: MOCK_LIFETIME_PRODUCT_ID, metadata: { organizationId: TEST_ORG_ID } },
      });

      const result = await processPolarWebhook(payload, {
        "webhook-id": "evt_invalid_sig",
        "webhook-timestamp": String(Math.floor(Date.now() / 1000)),
        "webhook-signature": "v1,invalidsignature",
      });

      expect(result.handled).toBe(false);
      expect(result.error).toContain("Invalid Polar webhook signature");
    });
  });

  describe("Idempotency", () => {
    it("should process valid webhook once and skip duplicates", async () => {
      // Create valid signed webhook
      const webhookId = "evt_idempotency_test_001";
      const timestamp = Math.floor(Date.now() / 1000);
      const payload = {
        type: "order.paid",
        data: {
          id: "order_idempotency_test",
          product_id: MOCK_LIFETIME_PRODUCT_ID,
          metadata: { organizationId: TEST_ORG_ID },
        },
      };

      const signedPayload = JSON.stringify(payload);
      const wh = new Webhook(MOCK_WEBHOOK_SECRET);
      const headers = generateSvixHeaders(wh, webhookId, timestamp, signedPayload);

      // First call - should process
      const result1 = await processPolarWebhook(signedPayload, headers);
      expect(result1.handled).toBe(true);
      expect(result1.eventType).toBe("order.paid");
      expect(result1.skipped).toBeUndefined();

      // Second call - should skip as duplicate
      const result2 = await processPolarWebhook(signedPayload, headers);
      expect(result2.handled).toBe(true);
      expect(result2.skipped).toBe(true);
      expect(result2.reason).toBe("duplicate_event");

      // Verify idempotency was recorded
      const isProcessed = await WebhookIdempotencyService.isProcessed("polar", webhookId);
      expect(isProcessed).toBe(true);
    });
  });

  describe("Lifetime purchase flow", () => {
    it("should grant launch_library entitlement on order.paid", async () => {
      const webhookId = TEST_LIFETIME_EVENT_ID;
      const timestamp = Math.floor(Date.now() / 1000);
      const payload = {
        type: "order.paid",
        data: {
          id: "order_lifetime_001",
          product_id: MOCK_LIFETIME_PRODUCT_ID,
          metadata: { organizationId: TEST_ORG_ID },
        },
      };

      const signedPayload = JSON.stringify(payload);
      const wh = new Webhook(MOCK_WEBHOOK_SECRET);
      const headers = generateSvixHeaders(wh, webhookId, timestamp, signedPayload);

      // Process webhook
      const result = await processPolarWebhook(signedPayload, headers);
      expect(result.handled).toBe(true);
      expect(result.eventType).toBe("order.paid");
      expect(result.organizationId).toBe(TEST_ORG_ID);

      // Verify entitlement was created
      const entitlement = await prisma.commercialEntitlement.findFirst({
        where: { organizationId: TEST_ORG_ID, kind: "launch_library", status: "active" },
      });
      expect(entitlement).toBeTruthy();
      expect(entitlement?.providerEventId).toBe("order_lifetime_001");

      // Verify EntitlementService recognizes it
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      expect(check.hasAccess).toBe(true);
      expect(check.hasLifetime).toBe(true);
      expect(check.weeklyAllowance).toBe(50);

      // Verify usage tracking works
      const allowance = await EntitlementService.getWeeklyAllowance(TEST_ORG_ID);
      expect(allowance.allowed).toBe(50);
      expect(allowance.used).toBe(0);
      expect(allowance.remaining).toBe(50);
    });

    it("should mark entitlement as refunded on order.refunded", async () => {
      // First create an active entitlement
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "order_to_refund",
          purchasedAt: new Date(),
        },
      });

      // Send refund webhook
      const webhookId = "evt_refund_test";
      const timestamp = Math.floor(Date.now() / 1000);
      const payload = {
        type: "order.refunded",
        data: {
          id: "order_to_refund",
          product_id: MOCK_LIFETIME_PRODUCT_ID,
          metadata: { organizationId: TEST_ORG_ID },
        },
      };

      const signedPayload = JSON.stringify(payload);
      const wh = new Webhook(MOCK_WEBHOOK_SECRET);
      const headers = generateSvixHeaders(wh, webhookId, timestamp, signedPayload);

      const result = await processPolarWebhook(signedPayload, headers);
      expect(result.handled).toBe(true);

      // Verify entitlement is now refunded
      const entitlement = await prisma.commercialEntitlement.findFirst({
        where: { organizationId: TEST_ORG_ID, providerEventId: "order_to_refund" },
      });
      expect(entitlement?.status).toBe("refunded");
      expect(entitlement?.revokedAt).toBeTruthy();

      // Verify EntitlementService denies access
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      expect(check.hasAccess).toBe(false);
      expect(check.hasLifetime).toBe(false);
    });
  });

  describe("Monthly subscription flow", () => {
    it("should grant subscription_library entitlement on order.paid", async () => {
      const webhookId = TEST_MONTHLY_EVENT_ID;
      const timestamp = Math.floor(Date.now() / 1000);
      const periodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      const payload = {
        type: "order.paid",
        data: {
          id: "order_monthly_001",
          product_id: MOCK_MONTHLY_PRODUCT_ID,
          current_period_end: periodEnd.toISOString(),
          metadata: { organizationId: TEST_ORG_ID },
        },
      };

      const signedPayload = JSON.stringify(payload);
      const wh = new Webhook(MOCK_WEBHOOK_SECRET);
      const headers = generateSvixHeaders(wh, webhookId, timestamp, signedPayload);

      const result = await processPolarWebhook(signedPayload, headers);
      expect(result.handled).toBe(true);
      expect(result.eventType).toBe("order.paid");

      // Verify entitlement was created
      const entitlement = await prisma.commercialEntitlement.findFirst({
        where: { organizationId: TEST_ORG_ID, kind: "subscription_library", status: "active" },
      });
      expect(entitlement).toBeTruthy();
      expect(entitlement?.periodEndsAt?.getTime()).toBeCloseTo(periodEnd.getTime(), -3); // Within seconds

      // Verify EntitlementService recognizes it
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      expect(check.hasAccess).toBe(true);
      expect(check.hasMonthly).toBe(true);
      expect(check.weeklyAllowance).toBe(100);
    });

    it("should mark subscription as expired on subscription.canceled with past period end", async () => {
      // Create active subscription
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // Yesterday
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "subscription_library",
          status: "active",
          provider: "polar",
          providerEventId: "sub_to_cancel",
          periodEndsAt: pastDate,
          purchasedAt: new Date(),
        },
      });

      const webhookId = "evt_cancel_test";
      const timestamp = Math.floor(Date.now() / 1000);
      const payload = {
        type: "subscription.canceled",
        data: {
          id: "sub_to_cancel",
          product_id: MOCK_MONTHLY_PRODUCT_ID,
          current_period_end: pastDate.toISOString(),
          metadata: { organizationId: TEST_ORG_ID },
        },
      };

      const signedPayload = JSON.stringify(payload);
      const wh = new Webhook(MOCK_WEBHOOK_SECRET);
      const headers = generateSvixHeaders(wh, webhookId, timestamp, signedPayload);

      await processPolarWebhook(signedPayload, headers);

      // Verify entitlement is expired
      const entitlement = await prisma.commercialEntitlement.findFirst({
        where: { organizationId: TEST_ORG_ID, kind: "subscription_library" },
      });
      expect(entitlement?.status).toBe("expired");

      // Verify access is denied
      const check = await EntitlementService.getEntitlementCheck(TEST_ORG_ID);
      expect(check.hasAccess).toBe(false);
      expect(check.hasMonthly).toBe(false);
    });
  });

  describe("Content pack flow", () => {
    it("should grant content_pack entitlement for batch purchase", async () => {
      // Create a release batch with Polar product ID
      const batch = await prisma.releaseBatch.create({
        data: {
          name: "Test Batch 2024-Q1",
          slug: "test-batch-2024-q1",
          status: "published",
          polarProductId: "prod_pack_test_789",
        },
      });

      const webhookId = TEST_PACK_EVENT_ID;
      const timestamp = Math.floor(Date.now() / 1000);
      const payload = {
        type: "order.paid",
        data: {
          id: "order_pack_001",
          product_id: "prod_pack_test_789",
          metadata: {
            organizationId: TEST_ORG_ID,
            purchase: "pack",
            batchId: batch.id,
          },
        },
      };

      const signedPayload = JSON.stringify(payload);
      const wh = new Webhook(MOCK_WEBHOOK_SECRET);
      const headers = generateSvixHeaders(wh, webhookId, timestamp, signedPayload);

      const result = await processPolarWebhook(signedPayload, headers);
      expect(result.handled).toBe(true);

      // Verify content pack entitlement
      const entitlement = await prisma.commercialEntitlement.findFirst({
        where: { organizationId: TEST_ORG_ID, kind: "content_pack", batchId: batch.id },
      });
      expect(entitlement).toBeTruthy();
      expect(entitlement?.status).toBe("active");

      // Verify EntitlementService recognizes it
      const packs = await EntitlementService.getContentPackEntitlements(TEST_ORG_ID);
      expect(packs).toHaveLength(1);
      expect(packs[0].batchId).toBe(batch.id);

      const hasBatchAccess = await EntitlementService.hasBatchAccess(TEST_ORG_ID, batch.id);
      expect(hasBatchAccess).toBe(true);

      // Cleanup
      await prisma.releaseBatch.delete({ where: { id: batch.id } });
    });
  });

  describe("Usage tracking integration", () => {
    it("should allow reservation after lifetime purchase", async () => {
      // Grant lifetime via webhook
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "order_usage_test",
          purchasedAt: new Date(),
        },
      });

      // Attempt to reserve allowance
      const videoId = "video_test_001";
      const reservation = await UsageLedgerService.reserveAllowance(
        TEST_ORG_ID,
        videoId,
        "export",
        "UTC"
      );

      expect(reservation.success).toBe(true);
      expect(reservation.reservation).toBeTruthy();
      expect(reservation.reservation?.status).toBe("reserved");

      // Verify allowance tracking
      const allowance = await EntitlementService.getWeeklyAllowance(TEST_ORG_ID);
      expect(allowance.used).toBe(1);
      expect(allowance.remaining).toBe(49);
    });

    it("should enforce 50 weekly limit for lifetime users", async () => {
      // Grant lifetime
      await prisma.commercialEntitlement.create({
        data: {
          organizationId: TEST_ORG_ID,
          kind: "launch_library",
          status: "active",
          provider: "polar",
          providerEventId: "order_limit_test",
          purchasedAt: new Date(),
        },
      });

      // Reserve 50 videos (lifetime limit)
      const reservations = [];
      for (let i = 0; i < 50; i++) {
        const result = await UsageLedgerService.reserveAllowance(
          TEST_ORG_ID,
          `video_limit_${i}`,
          "export",
          "UTC"
        );
        expect(result.success).toBe(true);
        reservations.push(result.reservation);
      }

      // 51st should fail
      const failedReservation = await UsageLedgerService.reserveAllowance(
        TEST_ORG_ID,
        "video_limit_51",
        "export",
        "UTC"
      );
      expect(failedReservation.success).toBe(false);
      expect(failedReservation.error).toContain("quota");

      // Verify allowance is exhausted
      const allowance = await EntitlementService.getWeeklyAllowance(TEST_ORG_ID);
      expect(allowance.used).toBe(50);
      expect(allowance.remaining).toBe(0);
    });
  });
});

/**
 * Helper function to generate valid Svix headers for testing
 */
function generateSvixHeaders(
  wh: Webhook,
  webhookId: string,
  timestamp: number,
  payload: string
): Record<string, string> {
  // Svix uses base64 encoding for the signature
  const msgId = webhookId;
  const msgTimestamp = timestamp.toString();
  
  // Svix signature format: "v1,<signature>"
  // For testing, we'll use the Webhook.sign method if available, otherwise create mock
  try {
    const signature = (wh as any).sign(msgId, msgTimestamp, payload);
    return {
      "webhook-id": msgId,
      "webhook-timestamp": msgTimestamp,
      "webhook-signature": signature,
    };
  } catch {
    // Fallback: create a mock signature structure
    // In real tests, you'd need to actually sign with the HMAC secret
    const toSign = `${msgId}.${msgTimestamp}.${payload}`;
    const crypto = require("crypto");
    const signature = crypto
      .createHmac("sha256", MOCK_WEBHOOK_SECRET.replace("whsec_", ""))
      .update(toSign)
      .digest("base64");
    
    return {
      "webhook-id": msgId,
      "webhook-timestamp": msgTimestamp,
      "webhook-signature": `v1,${signature}`,
    };
  }
}
