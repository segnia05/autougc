/**
 * WebhookIdempotencyService Unit Tests
 * 
 * Tests webhook event deduplication:
 * - First event processed
 * - Duplicate events rejected
 * - Payload hash verification
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { WebhookIdempotencyService } from '@/lib/services/WebhookIdempotencyService';
import { prisma } from '@/lib/db/prisma';

describe('WebhookIdempotencyService', () => {
  const testProvider = 'polar';
  const testEventId = `test-event-${Date.now()}`;
  const testPayload = {
    type: 'checkout.completed',
    data: {
      id: 'order_123',
      amount: 14999,
    },
  };

  afterEach(async () => {
    // Cleanup
    await prisma.webhookEvent.deleteMany({
      where: {
        provider: testProvider,
        eventId: testEventId,
      },
    });
  });

  describe('Check and Record Event', () => {
    it('should process first event', async () => {
      const result = await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        testPayload
      );

      expect(result.shouldProcess).toBe(true);
      expect(result.isDuplicate).toBe(false);
      expect(result.eventId).toBe(testEventId);

      // Verify stored in database
      const stored = await prisma.webhookEvent.findUnique({
        where: {
          provider_eventId: {
            provider: testProvider,
            eventId: testEventId,
          },
        },
      });

      expect(stored).not.toBeNull();
      expect(stored?.type).toBe('checkout.completed');
      expect(stored?.processedAt).not.toBeNull();
    });

    it('should reject duplicate event', async () => {
      // First event
      await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        testPayload
      );

      // Duplicate
      const result = await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        testPayload
      );

      expect(result.shouldProcess).toBe(false);
      expect(result.isDuplicate).toBe(true);

      // Should only have 1 record
      const count = await prisma.webhookEvent.count({
        where: {
          provider: testProvider,
          eventId: testEventId,
        },
      });
      expect(count).toBe(1);
    });

    it('should detect payload tampering', async () => {
      // First event
      await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        testPayload
      );

      // Tampered payload (different data)
      const tamperedPayload = {
        ...testPayload,
        data: {
          ...testPayload.data,
          amount: 99999, // Changed amount
        },
      };

      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();

      const result = await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        tamperedPayload
      );

      expect(result.shouldProcess).toBe(false);
      expect(result.isDuplicate).toBe(true);
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('hash mismatch')
      );

      consoleSpy.mockRestore();
    });
  });

  describe('Query Methods', () => {
    it('should check if event was processed', async () => {
      await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        testPayload
      );

      const wasProcessed = await WebhookIdempotencyService.wasProcessed(
        testProvider,
        testEventId
      );

      expect(wasProcessed).toBe(true);
    });

    it('should return false for unprocessed event', async () => {
      const wasProcessed = await WebhookIdempotencyService.wasProcessed(
        testProvider,
        'nonexistent-event'
      );

      expect(wasProcessed).toBe(false);
    });

    it('should get event details', async () => {
      await WebhookIdempotencyService.checkAndRecordEvent(
        testProvider,
        testEventId,
        'checkout.completed',
        testPayload
      );

      const event = await WebhookIdempotencyService.getEvent(
        testProvider,
        testEventId
      );

      expect(event).not.toBeNull();
      expect(event?.type).toBe('checkout.completed');
      expect(event?.payloadHash).toBeDefined();
    });
  });

  describe('Multiple Providers', () => {
    it('should handle same eventId across different providers', async () => {
      const sharedEventId = `shared-${Date.now()}`;

      const polarResult = await WebhookIdempotencyService.checkAndRecordEvent(
        'polar',
        sharedEventId,
        'checkout.completed',
        testPayload
      );

      const stripeResult = await WebhookIdempotencyService.checkAndRecordEvent(
        'stripe',
        sharedEventId,
        'payment_intent.succeeded',
        testPayload
      );

      expect(polarResult.shouldProcess).toBe(true);
      expect(stripeResult.shouldProcess).toBe(true);

      // Both should be stored
      const count = await prisma.webhookEvent.count({
        where: { eventId: sharedEventId },
      });
      expect(count).toBe(2);

      // Cleanup
      await prisma.webhookEvent.deleteMany({
        where: { eventId: sharedEventId },
      });
    });
  });

  describe('Concurrent Requests', () => {
    it('should handle concurrent duplicate requests safely', async () => {
      const sharedEventId = `concurrent-${Date.now()}`;

      // Simulate 5 concurrent webhook deliveries (retries)
      const promises = Array.from({ length: 5 }, () =>
        WebhookIdempotencyService.checkAndRecordEvent(
          testProvider,
          sharedEventId,
          'checkout.completed',
          testPayload
        )
      );

      const results = await Promise.all(promises);

      // Exactly 1 should process, others rejected
      const shouldProcess = results.filter((r) => r.shouldProcess);
      const duplicates = results.filter((r) => r.isDuplicate);

      expect(shouldProcess.length).toBe(1);
      expect(duplicates.length).toBe(4);

      // Only 1 record in database
      const count = await prisma.webhookEvent.count({
        where: {
          provider: testProvider,
          eventId: sharedEventId,
        },
      });
      expect(count).toBe(1);

      // Cleanup
      await prisma.webhookEvent.deleteMany({
        where: { eventId: sharedEventId },
      });
    });
  });
});
