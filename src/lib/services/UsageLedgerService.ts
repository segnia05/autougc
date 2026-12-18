/**
 * UsageLedgerService
 * 
 * Manages weekly allowance reservations and commits.
 * Implements the shared allowance rule:
 * - Export + Publish same video = 1 allowance (not 2)
 * - Failed operations release reservations
 * - Idempotent and transactional
 * 
 * Flow:
 * 1. Reserve: Create reservation (status: reserved)
 * 2. Commit: Mark as committed when operation succeeds
 * 3. Release: Return allowance if operation fails (before commit)
 */

import { prisma } from '@/lib/db/prisma';
import { UsageReservationStatus } from '@prisma/client';
import { EntitlementService } from './EntitlementService';
import { utcWeekKey } from '@/lib/billing/commercialRules';
import { COMMERCIAL_POLICY } from '@/lib/billing/commercialPolicy';

export interface ReservationResult {
  success: boolean;
  reservationId?: string;
  error?: string;
  remaining?: number;
}

export interface CommitResult {
  success: boolean;
  error?: string;
}

export class UsageLedgerService {
  /**
   * Reserve one allowance unit for a video export/publish
   * This is atomic and idempotent per organizationId + videoId
   * 
   * If reservation already exists for this video:
   * - If committed: Return success (no additional charge)
   * - If reserved: Return existing reservation
   * - If released: Create new reservation
   */
  static async reserveAllowance(
    organizationId: string,
    videoId: string,
    reason: string,
    timezone: string = 'UTC'
  ): Promise<ReservationResult> {
    // Check if organization has active plan
    const planValidation = await EntitlementService.validateHasActiveplan(
      organizationId
    );
    if (!planValidation.valid) {
      return {
        success: false,
        error: planValidation.error,
      };
    }

    const weekKey = utcWeekKey(new Date());

    try {
      return await prisma.$transaction(async (tx) => {
        const existing = await tx.usageReservation.findUnique({
          where: { organizationId_videoId: { organizationId, videoId } },
        });
        if (existing && existing.status !== UsageReservationStatus.released) {
          return {
            success: true,
            reservationId: existing.id,
            remaining: Math.max(0, planValidation.weeklyLimit - await tx.usageReservation.count({
              where: { organizationId, weekKey, status: { in: [UsageReservationStatus.reserved, UsageReservationStatus.committed] } },
            })),
          };
        }
        const used = await tx.usageReservation.count({
          where: { organizationId, weekKey, status: { in: [UsageReservationStatus.reserved, UsageReservationStatus.committed] } },
        });
        if (used >= planValidation.weeklyLimit) {
          return { success: false, error: `The weekly allowance of ${planValidation.weeklyLimit} is used.`, remaining: 0 };
        }
        const reservation = existing
          ? await tx.usageReservation.update({
              where: { id: existing.id },
              data: { status: UsageReservationStatus.reserved, weekKey, timezone: COMMERCIAL_POLICY.weekTimezone, reason },
            })
          : await tx.usageReservation.create({
              data: { organizationId, videoId, weekKey, timezone: COMMERCIAL_POLICY.weekTimezone, status: UsageReservationStatus.reserved, reason },
            });
        return { success: true, reservationId: reservation.id, remaining: planValidation.weeklyLimit - used - 1 };
      });
    } catch (error: unknown) {
      const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
      if (code === "P2002") {
        // Another request created reservation, fetch it
        const concurrent = await prisma.usageReservation.findUnique({
          where: {
            organizationId_videoId: {
              organizationId,
              videoId,
            },
          },
        });
        if (concurrent) {
          return {
            success: true,
            reservationId: concurrent.id,
            remaining: await this.getRemainingAllowance(
              organizationId,
              timezone
            ),
          };
        }
      }

      const message = error instanceof Error ? error.message : "The allowance could not be reserved.";
      return {
        success: false,
        error: message,
      };
    }
  }

  static async commitAllowance(organizationId: string, videoId: string): Promise<CommitResult> {
    const reservation = await this.getReservationByVideoId(organizationId, videoId);
    if (!reservation) return { success: false, error: "Reservation not found" };
    return this.commitReservation(reservation.id);
  }

  static async releaseAllowance(organizationId: string, videoId: string): Promise<CommitResult> {
    const reservation = await this.getReservationByVideoId(organizationId, videoId);
    if (!reservation || reservation.status === UsageReservationStatus.committed) return { success: true };
    return this.releaseReservation(reservation.id);
  }

  /**
   * Commit a reservation after successful operation
   * This permanently consumes the allowance
   */
  static async commitReservation(
    reservationId: string
  ): Promise<CommitResult> {
    try {
      const reservation = await prisma.usageReservation.findUnique({
        where: { id: reservationId },
      });

      if (!reservation) {
        return {
          success: false,
          error: 'Reservation not found',
        };
      }

      // Already committed, idempotent success
      if (reservation.status === UsageReservationStatus.committed) {
        return { success: true };
      }

      // Can only commit reserved status
      if (reservation.status !== UsageReservationStatus.reserved) {
        return {
          success: false,
          error: `Cannot commit reservation with status: ${reservation.status}`,
        };
      }

      await prisma.usageReservation.update({
        where: { id: reservationId },
        data: {
          status: UsageReservationStatus.committed,
          updatedAt: new Date(),
        },
      });

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to commit reservation: ${error.message}`,
      };
    }
  }

  /**
   * Release a reservation if operation fails
   * This returns the allowance to the pool
   * Can only release reservations that haven't been committed
   */
  static async releaseReservation(
    reservationId: string
  ): Promise<CommitResult> {
    try {
      const reservation = await prisma.usageReservation.findUnique({
        where: { id: reservationId },
      });

      if (!reservation) {
        return {
          success: false,
          error: 'Reservation not found',
        };
      }

      // Already released, idempotent success
      if (reservation.status === UsageReservationStatus.released) {
        return { success: true };
      }

      // Cannot release committed reservations
      if (reservation.status === UsageReservationStatus.committed) {
        return {
          success: false,
          error: 'Cannot release committed reservation',
        };
      }

      await prisma.usageReservation.update({
        where: { id: reservationId },
        data: {
          status: UsageReservationStatus.released,
          updatedAt: new Date(),
        },
      });

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: `Failed to release reservation: ${error.message}`,
      };
    }
  }

  /**
   * Get remaining allowance for current week
   */
  static async getRemainingAllowance(
    organizationId: string,
    timezone: string = 'UTC'
  ): Promise<number> {
    const allowanceInfo = await EntitlementService.getWeeklyAllowance(
      organizationId,
      timezone
    );
    return allowanceInfo.remaining;
  }

  /**
   * Get usage history for an organization
   */
  static async getUsageHistory(
    organizationId: string,
    weekKey?: string
  ) {
    const where: any = {
      organizationId,
      status: UsageReservationStatus.committed,
    };

    if (weekKey) {
      where.weekKey = weekKey;
    }

    return await prisma.usageReservation.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
      take: 100,
    });
  }

  /**
   * Get reservation by video ID
   * Used to check if video already has a reservation
   */
  static async getReservationByVideoId(
    organizationId: string,
    videoId: string
  ) {
    return await prisma.usageReservation.findUnique({
      where: {
        organizationId_videoId: {
          organizationId,
          videoId,
        },
      },
    });
  }

  /**
   * Check if video already has committed allowance
   * Used to implement shared allowance rule (export + publish = 1 charge)
   */
  static async hasCommittedAllowance(
    organizationId: string,
    videoId: string
  ): Promise<boolean> {
    const reservation = await this.getReservationByVideoId(
      organizationId,
      videoId
    );
    return reservation?.status === UsageReservationStatus.committed;
  }

  /**
   * Get current week statistics
   */
  static async getWeekStats(organizationId: string, timezone: string = 'UTC') {
    const weekKey = utcWeekKey(new Date());

    const [reserved, committed, released] = await Promise.all([
      prisma.usageReservation.count({
        where: {
          organizationId,
          weekKey,
          status: UsageReservationStatus.reserved,
        },
      }),
      prisma.usageReservation.count({
        where: {
          organizationId,
          weekKey,
          status: UsageReservationStatus.committed,
        },
      }),
      prisma.usageReservation.count({
        where: {
          organizationId,
          weekKey,
          status: UsageReservationStatus.released,
        },
      }),
    ]);

    return {
      weekKey,
      reserved,
      committed,
      released,
      total: reserved + committed,
    };
  }

  /**
   * Calculate week key (matches EntitlementService)
   */
  /**
   * Clean up old released reservations (optional maintenance)
   * Can be run periodically to keep table size manageable
   */
  static async cleanupOldReservations(daysOld: number = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await prisma.usageReservation.deleteMany({
      where: {
        status: UsageReservationStatus.released,
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    return {
      deleted: result.count,
    };
  }
}
