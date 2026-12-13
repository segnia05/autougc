/**
 * EntitlementService
 * 
 * Centralized authorization for reaction library access.
 * Implements the approved commercial model:
 * - Lifetime: Launch library (3000+ clips) + 50/week
 * - Monthly: Subscriber library (1500+) + auto new releases + 100/week
 * - Content Packs: $30 permanent batch access for Lifetime customers
 * 
 * This service is the SINGLE source of truth for entitlement checks.
 * Never duplicate this logic in routes or components.
 */

import { prisma } from '@/lib/db/prisma';
import {
  AssetPool,
  EntitlementKind,
  CommercialEntitlementStatus,
  ReleaseBatchStatus,
} from '@prisma/client';

export interface EntitlementCheck {
  hasAccess: boolean;
  reason?: string;
  allowedPools: AssetPool[];
  weeklyLimit: number;
  isLifetime: boolean;
  isMonthlyActive: boolean;
  purchasedBatchIds: string[];
}

export interface WeeklyAllowanceInfo {
  remaining: number;
  limit: number;
  used: number;
  resetDate: Date;
  weekKey: string;
}

export class EntitlementService {
  /**
   * Check if organization has access to a specific reaction asset
   */
  static async checkAssetAccess(
    organizationId: string,
    assetId: string
  ): Promise<{ hasAccess: boolean; reason?: string }> {
    // Get asset with pool information
    const asset = await prisma.reactionAsset.findUnique({
      where: { id: assetId },
      select: {
        id: true,
        pool: true,
        status: true,
        batchLinks: {
          select: {
            batchId: true,
          },
        },
      },
    });

    if (!asset || asset.status !== 'published') {
      return { hasAccess: false, reason: 'Asset not found or not published' };
    }

    // Get organization entitlements
    const entitlementCheck = await this.getEntitlementCheck(organizationId);

    // Check access based on pool
    switch (asset.pool) {
      case AssetPool.launch:
        if (entitlementCheck.isLifetime) {
          return { hasAccess: true };
        }
        return {
          hasAccess: false,
          reason: 'Launch library requires Lifetime plan',
        };

      case AssetPool.subscriber:
        if (entitlementCheck.isMonthlyActive || entitlementCheck.isLifetime) {
          return { hasAccess: true };
        }
        return {
          hasAccess: false,
          reason: 'Subscriber library requires active Monthly or Lifetime plan',
        };

      case AssetPool.batch:
        // Check if batch is owned via content pack purchase
        const batchId = asset.batchLinks[0]?.batchId;
        if (!batchId) {
          return { hasAccess: false, reason: 'Asset batch not configured' };
        }

        // Lifetime can purchase packs
        if (entitlementCheck.purchasedBatchIds.includes(batchId)) {
          return { hasAccess: true };
        }

        // Active monthly subscriber gets published batches automatically
        if (entitlementCheck.isMonthlyActive) {
          const batch = await prisma.releaseBatch.findUnique({
            where: { id: batchId },
            select: { status: true },
          });
          if (batch?.status === ReleaseBatchStatus.published) {
            return { hasAccess: true };
          }
        }

        return {
          hasAccess: false,
          reason: 'Content pack requires purchase or active Monthly subscription',
        };

      default:
        return { hasAccess: false, reason: 'Unknown asset pool' };
    }
  }

  /**
   * Get comprehensive entitlement information for an organization
   */
  static async getEntitlementCheck(
    organizationId: string
  ): Promise<EntitlementCheck> {
    const now = new Date();

    // Fetch all active entitlements
    const entitlements = await prisma.commercialEntitlement.findMany({
      where: {
        organizationId,
        status: CommercialEntitlementStatus.active,
      },
      include: {
        batch: true,
      },
    });

    const hasLifetime = entitlements.some(
      (e) => e.kind === EntitlementKind.launch_library
    );

    const activeSubscription = entitlements.find(
      (e) =>
        e.kind === EntitlementKind.subscription_library &&
        e.periodEndsAt &&
        e.periodEndsAt > now
    );

    const isMonthlyActive = !!activeSubscription;

    const purchasedBatchIds = entitlements
      .filter((e) => e.kind === EntitlementKind.content_pack && e.batchId)
      .map((e) => e.batchId!);

    // Determine allowed pools
    const allowedPools: AssetPool[] = [];
    if (hasLifetime) {
      allowedPools.push(AssetPool.launch);
      allowedPools.push(AssetPool.subscriber); // Lifetime also gets subscriber content
    }
    if (isMonthlyActive) {
      allowedPools.push(AssetPool.subscriber);
    }
    if (purchasedBatchIds.length > 0 || isMonthlyActive) {
      allowedPools.push(AssetPool.batch);
    }

    // Weekly limit based on plan
    const weeklyLimit = hasLifetime ? 50 : isMonthlyActive ? 100 : 0;

    return {
      hasAccess: allowedPools.length > 0,
      allowedPools: Array.from(new Set(allowedPools)),
      weeklyLimit,
      isLifetime: hasLifetime,
      isMonthlyActive,
      purchasedBatchIds,
      reason:
        allowedPools.length === 0
          ? 'No active plan. Purchase Lifetime or Monthly to access library.'
          : undefined,
    };
  }

  /**
   * Get accessible pools for an organization
   * Used for filtering library queries
   */
  static async getAccessiblePools(
    organizationId: string
  ): Promise<AssetPool[]> {
    const entitlementCheck = await this.getEntitlementCheck(organizationId);
    return entitlementCheck.allowedPools;
  }

  /**
   * Get weekly allowance information
   * Returns remaining allowance and reset date
   */
  static async getWeeklyAllowance(
    organizationId: string,
    timezone: string = 'UTC'
  ): Promise<WeeklyAllowanceInfo> {
    const entitlementCheck = await this.getEntitlementCheck(organizationId);
    const weeklyLimit = entitlementCheck.weeklyLimit;

    // Calculate current week key
    const weekKey = this.calculateWeekKey(new Date(), timezone);

    // Count committed reservations for this week
    const usedCount = await prisma.usageReservation.count({
      where: {
        organizationId,
        weekKey,
        status: 'committed',
      },
    });

    // Calculate reset date (next Sunday midnight UTC)
    const resetDate = this.calculateNextReset(timezone);

    return {
      remaining: Math.max(0, weeklyLimit - usedCount),
      limit: weeklyLimit,
      used: usedCount,
      resetDate,
      weekKey,
    };
  }

  /**
   * Check if organization has remaining weekly allowance
   */
  static async hasRemainingAllowance(
    organizationId: string,
    timezone: string = 'UTC'
  ): Promise<boolean> {
    const allowanceInfo = await this.getWeeklyAllowance(
      organizationId,
      timezone
    );
    return allowanceInfo.remaining > 0;
  }

  /**
   * Get active subscription details
   */
  static async getActiveSubscription(organizationId: string) {
    const now = new Date();
    return await prisma.commercialEntitlement.findFirst({
      where: {
        organizationId,
        kind: EntitlementKind.subscription_library,
        status: CommercialEntitlementStatus.active,
        periodEndsAt: {
          gt: now,
        },
      },
      orderBy: {
        periodEndsAt: 'desc',
      },
    });
  }

  /**
   * Get lifetime entitlement
   */
  static async getLifetimeEntitlement(organizationId: string) {
    return await prisma.commercialEntitlement.findFirst({
      where: {
        organizationId,
        kind: EntitlementKind.launch_library,
        status: CommercialEntitlementStatus.active,
      },
    });
  }

  /**
   * Get purchased content packs
   */
  static async getContentPackEntitlements(organizationId: string) {
    return await prisma.commercialEntitlement.findMany({
      where: {
        organizationId,
        kind: EntitlementKind.content_pack,
        status: CommercialEntitlementStatus.active,
      },
      include: {
        batch: true,
      },
      orderBy: {
        purchasedAt: 'desc',
      },
    });
  }

  /**
   * Check if organization owns a specific content pack
   */
  static async hasBatchAccess(
    organizationId: string,
    batchId: string
  ): Promise<boolean> {
    const entitlementCheck = await this.getEntitlementCheck(organizationId);

    // Lifetime customers who purchased the pack
    if (entitlementCheck.purchasedBatchIds.includes(batchId)) {
      return true;
    }

    // Active monthly subscribers get published batches
    if (entitlementCheck.isMonthlyActive) {
      const batch = await prisma.releaseBatch.findUnique({
        where: { id: batchId },
        select: { status: true },
      });
      return batch?.status === ReleaseBatchStatus.published;
    }

    return false;
  }

  /**
   * Calculate week key for usage tracking
   * Format: YYYY-Www (e.g., "2024-W51")
   * Week starts Sunday
   */
  private static calculateWeekKey(date: Date, timezone: string): string {
    // Convert to specified timezone
    const dateInTz = new Date(
      date.toLocaleString('en-US', { timeZone: timezone })
    );

    // Get the year
    const year = dateInTz.getFullYear();

    // Calculate week number (Sunday as start of week)
    const startOfYear = new Date(year, 0, 1);
    const startDayOfWeek = startOfYear.getDay(); // 0 = Sunday
    const daysOffset = startDayOfWeek === 0 ? 0 : 7 - startDayOfWeek;
    const firstSunday = new Date(year, 0, 1 + daysOffset);

    const diffMs = dateInTz.getTime() - firstSunday.getTime();
    const weekNumber = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000)) + 1;

    return `${year}-W${weekNumber.toString().padStart(2, '0')}`;
  }

  /**
   * Calculate next reset date (Sunday midnight in specified timezone)
   */
  private static calculateNextReset(timezone: string): Date {
    const now = new Date();
    const nowInTz = new Date(now.toLocaleString('en-US', { timeZone: timezone }));

    // Find next Sunday
    const dayOfWeek = nowInTz.getDay(); // 0 = Sunday
    const daysUntilSunday = dayOfWeek === 0 ? 7 : 7 - dayOfWeek;

    const nextSunday = new Date(nowInTz);
    nextSunday.setDate(nextSunday.getDate() + daysUntilSunday);
    nextSunday.setHours(0, 0, 0, 0);

    return nextSunday;
  }

  /**
   * Validate that a weekly limit is configured for the organization
   * Returns error if organization has no active plan
   */
  static async validateHasActiveplan(organizationId: string): Promise<{
    valid: boolean;
    error?: string;
    weeklyLimit: number;
  }> {
    const entitlementCheck = await this.getEntitlementCheck(organizationId);

    if (entitlementCheck.weeklyLimit === 0) {
      return {
        valid: false,
        error:
          'No active plan. Purchase Lifetime ($149.99) or Monthly ($50) to access the reaction library.',
        weeklyLimit: 0,
      };
    }

    return {
      valid: true,
      weeklyLimit: entitlementCheck.weeklyLimit,
    };
  }
}
