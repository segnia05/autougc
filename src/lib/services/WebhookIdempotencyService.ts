/**
 * WebhookIdempotencyService
 * 
 * Ensures webhook events are processed exactly once.
 * Prevents duplicate entitlements from webhook retries or replays.
 * 
 * Uses webhook_events table as deduplication log.
 */

import { prisma } from '@/lib/db/prisma';
import crypto from 'crypto';

export interface WebhookProcessingResult {
  shouldProcess: boolean;
  eventId: string;
  isDuplicate: boolean;
}

export class WebhookIdempotencyService {
  /**
   * Check if webhook event should be processed
   * Returns false if already processed (idempotent)
   */
  static async checkAndRecordEvent(
    provider: string,
    eventId: string,
    eventType: string,
    payload: any
  ): Promise<WebhookProcessingResult> {
    // Calculate payload hash for verification
    const payloadHash = this.hashPayload(payload);

    try {
      // Try to create webhook event record
      await prisma.webhookEvent.create({
        data: {
          provider,
          eventId,
          type: eventType,
          payloadHash,
          processedAt: new Date(),
        },
      });

      return {
        shouldProcess: true,
        eventId,
        isDuplicate: false,
      };
    } catch (error: any) {
      // Unique constraint violation means event already processed
      if (error.code === 'P2002') {
        // Verify payload hash matches (detect payload tampering)
        const existing = await prisma.webhookEvent.findUnique({
          where: {
            provider_eventId: {
              provider,
              eventId,
            },
          },
        });

        if (existing && existing.payloadHash !== payloadHash) {
          console.warn(
            `Webhook payload hash mismatch for ${provider}:${eventId}. ` +
              `Possible tampering or provider change.`
          );
        }

        return {
          shouldProcess: false,
          eventId,
          isDuplicate: true,
        };
      }

      // Unexpected error, log and reject
      console.error(`Webhook idempotency check failed:`, error);
      throw error;
    }
  }

  /**
   * Check if event was already processed (read-only check)
   */
  static async wasProcessed(provider: string, eventId: string): Promise<boolean> {
    const existing = await prisma.webhookEvent.findUnique({
      where: {
        provider_eventId: {
          provider,
          eventId,
        },
      },
    });

    return !!existing;
  }

  /**
   * Get webhook event details
   */
  static async getEvent(provider: string, eventId: string) {
    return await prisma.webhookEvent.findUnique({
      where: {
        provider_eventId: {
          provider,
          eventId,
        },
      },
    });
  }

  /**
   * Calculate hash of webhook payload for verification
   */
  private static hashPayload(payload: any): string {
    const normalized = JSON.stringify(payload, Object.keys(payload).sort());
    return crypto.createHash('sha256').update(normalized).digest('hex');
  }

  /**
   * Clean up old webhook events (optional maintenance)
   * Keep records for audit but can delete after retention period
   */
  static async cleanupOldEvents(daysOld: number = 180) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.webhookEvent.deleteMany({
      where: {
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return {
      deleted: result.count,
    };
  }

  /**
   * Get recent webhook events for debugging
   */
  static async getRecentEvents(provider?: string, limit: number = 100) {
    return await prisma.webhookEvent.findMany({
      where: provider ? { provider } : undefined,
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
    });
  }
}
