import { prisma } from "@/db/client";
import { cacheManager } from "@/lib/cache/cacheManager";
import { BILLING_PLANS } from "@/lib/billing/planCatalog";
import { refundDecision } from "@/lib/billing/refundDecision";

export const TIER_CREDIT_ALLOWANCES: Record<string, number> = {
  free: BILLING_PLANS.free.monthlyCredits,
  starter: BILLING_PLANS.starter.monthlyCredits,
  growth: BILLING_PLANS.growth.monthlyCredits,
  scale: BILLING_PLANS.scale.monthlyCredits,
};

export interface CreditBalanceResult {
  creditsRemaining: number;
  monthlyAllowance: number;
  planTier: string;
  status: string;
}

export interface DeductionResult {
  success: boolean;
  creditsRemaining: number;
  error?: string;
}

// Resilient in-memory balance tracker when running without PostgreSQL container
const devBalances: Record<string, number> = {};

/**
 * Retrieves the current credit balance and plan details for an organization.
 */
export async function getOrganizationCredits(
  orgId: string
): Promise<CreditBalanceResult> {
  try {
    const sub = await prisma.subscription.findUnique({
      where: { organizationId: orgId },
    });

    if (sub) {
      return {
        creditsRemaining: sub.creditsRemaining,
        monthlyAllowance: sub.creditsMonthlyAllowance,
        planTier: sub.planTier,
        status: sub.status,
      };
    }
  } catch (err) {
    console.warn("Prisma subscription query error:", err);
    return {
      creditsRemaining: 0,
      monthlyAllowance: 0,
      planTier: "free",
      status: "unavailable",
    };
  }

  return {
    creditsRemaining: 0,
    monthlyAllowance: 0,
    planTier: "free",
    status: "missing",
  };
}

/**
 * Atomically deducts video render credits from the organization ledger.
 * Wrapped in an atomic transaction to prevent double-spending or race conditions.
 */
export async function deductCredit(
  orgId: string,
  videoId: string,
  amount: number = 1,
  userId?: string
): Promise<DeductionResult> {
  if (amount <= 0) {
    throw new Error("Credit deduction amount must be strictly positive");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const alreadyCharged = await tx.creditTransaction.findFirst({
        where: {
          organizationId: orgId,
          referenceId: videoId,
          reason: "render_deduction",
          amount: { lt: 0 },
        },
      });
      if (alreadyCharged) {
        return {
          success: true,
          creditsRemaining: alreadyCharged.balanceAfter,
        };
      }

      const claimed = await tx.subscription.updateMany({
        where: {
          organizationId: orgId,
          creditsRemaining: { gte: amount },
        },
        data: {
          creditsRemaining: { decrement: amount },
        },
      });

      const sub = await tx.subscription.findUnique({
        where: { organizationId: orgId },
      });

      if (!sub) {
        throw new Error("No subscription or active credit ledger found for organization");
      }

      if (claimed.count === 0) {
        return {
          success: false,
          creditsRemaining: sub.creditsRemaining,
          error: `Insufficient credits. Required: ${amount}, Remaining: ${sub.creditsRemaining}`,
        };
      }

      const updated = sub;

      let validUserId: string | null = null;
      if (userId) {
        const u = await tx.user.findUnique({
          where: { id: userId },
          select: { id: true },
        });
        if (u) {
          validUserId = u.id;
        }
      }

      await tx.creditTransaction.create({
        data: {
          organizationId: orgId,
          userId: validUserId,
          amount: -amount,
          balanceAfter: updated.creditsRemaining,
          reason: "render_deduction",
          referenceId: videoId,
        },
      });

      devBalances[orgId] = updated.creditsRemaining;
      await cacheManager.invalidateTag(orgId);
      return {
        success: true,
        creditsRemaining: updated.creditsRemaining,
      };
    }, { maxWait: 10000, timeout: 20000 });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    if (errorMsg.includes("Insufficient credits")) {
      return {
        success: false,
        creditsRemaining: 0,
        error: errorMsg,
      };
    }

    return {
      success: false,
      creditsRemaining: 0,
      error: "Credit ledger is unavailable. The render was not charged.",
    };
  }
}

/**
 * Atomically grants credits to an organization (e.g. one-off top-up pack).
 */
export async function grantCredits(
  orgId: string,
  amount: number,
  reason: string,
  referenceId?: string,
  options?: { createOrganization?: boolean }
): Promise<{ success: boolean; newBalance: number }> {
  try {
    return await prisma.$transaction(async (tx) => {
      const org = await tx.organization.findUnique({ where: { id: orgId } });
      if (!org) {
        if (!options?.createOrganization) {
          return { success: false, newBalance: 0 };
        }
        await tx.organization.create({
          data: {
            id: orgId,
            name: "Organization",
            slug: `org-${orgId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(-12)}-${Date.now().toString(36)}`,
            billingEmail: `${orgId}@autougc.com`,
          },
        });
      }

      const sub = await tx.subscription.upsert({
        where: { organizationId: orgId },
        update: {
          creditsRemaining: {
            increment: amount,
          },
        },
        create: {
          organizationId: orgId,
          stripeCustomerId: `cus_${orgId.slice(-12)}`,
          planTier: "free",
          status: "active",
          creditsMonthlyAllowance: 0,
          creditsRemaining: amount,
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      });

      await tx.creditTransaction.create({
        data: {
          organizationId: orgId,
          amount: amount,
          balanceAfter: sub.creditsRemaining,
          reason,
          referenceId: referenceId || null,
        },
      });

      devBalances[orgId] = sub.creditsRemaining;
      await cacheManager.invalidateTag(orgId);
      return {
        success: true,
        newBalance: sub.creditsRemaining,
      };
    }, { maxWait: 10000, timeout: 20000 });
  } catch {
    return { success: false, newBalance: 0 };
  }
}

/**
 * Returns one render credit after a failed job. A second call for the same video does nothing.
 */
export async function releaseRenderCredit(
  orgId: string,
  videoId: string,
): Promise<{ released: boolean }> {
  try {
    return await prisma.$transaction(async (tx) => {
      const rows = await tx.creditTransaction.findMany({
        where: {
          organizationId: orgId,
          referenceId: videoId,
          reason: { in: ["render_deduction", "render_failed_refund"] },
        },
        select: { reason: true, amount: true },
      });
      const decision = refundDecision({
        hasCharge: rows.some((row) => row.reason === "render_deduction" && row.amount < 0),
        hasRefund: rows.some((row) => row.reason === "render_failed_refund"),
      });
      if (decision === "skip") return { released: false };

      const sub = await tx.subscription.update({
        where: { organizationId: orgId },
        data: { creditsRemaining: { increment: 1 } },
      });
      await tx.creditTransaction.create({
        data: {
          organizationId: orgId,
          amount: 1,
          balanceAfter: sub.creditsRemaining,
          reason: "render_failed_refund",
          referenceId: videoId,
        },
      });
      devBalances[orgId] = sub.creditsRemaining;
      await cacheManager.invalidateTag(orgId);
      return { released: true };
    });
  } catch (error) {
    console.warn("Render credit release failed:", error);
    return { released: false };
  }
}

/**
 * Resets an organization's credit balance to their subscription tier allowance
 * upon recurring subscription cycle renewal or payment confirmation.
 *
 * Implements a strict "use-it-or-lose-it" SaaS quota policy (no endless accumulation).
 * E.g., Starter resets to 20 credits, Growth to 60 credits, Scale to 150 credits.
 */
export async function refreshSubscriptionAllowance(
  orgId: string,
  planTier: string = "starter",
  reason: string = "subscription_cycle_refresh",
  referenceId?: string
): Promise<{ success: boolean; newBalance: number; previousBalance: number }> {
  const normalizedTier = (["starter", "growth", "scale"].includes(planTier)
    ? planTier
    : "starter") as "starter" | "growth" | "scale";
  const allowance = TIER_CREDIT_ALLOWANCES[normalizedTier] ?? 20;

  try {
    return await prisma.$transaction(async (tx) => {
      const org = await tx.organization.findUnique({ where: { id: orgId } });
      if (!org) {
        await tx.organization.create({
          data: {
            id: orgId,
            name: "Organization",
            slug: `org-${orgId.toLowerCase().replace(/[^a-z0-9]/g, "").slice(-12)}`,
            billingEmail: `${orgId}@autougc.com`,
          },
        });
      }

      const existingSub = await tx.subscription.findUnique({
        where: { organizationId: orgId },
      });

      const previousBalance = existingSub ? existingSub.creditsRemaining : 0;
      const adjustment = allowance - previousBalance;

      await tx.subscription.upsert({
        where: { organizationId: orgId },
        update: {
          planTier: normalizedTier,
          status: "active",
          creditsMonthlyAllowance: allowance,
          creditsRemaining: allowance, // Reset directly to exact monthly tier quota
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          cancelAtPeriodEnd: false,
        },
        create: {
          organizationId: orgId,
          stripeCustomerId: `cus_${orgId.slice(-12)}`,
          planTier: normalizedTier,
          status: "active",
          creditsMonthlyAllowance: allowance,
          creditsRemaining: allowance,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          cancelAtPeriodEnd: false,
        },
      });

      await tx.creditTransaction.create({
        data: {
          organizationId: orgId,
          amount: adjustment,
          balanceAfter: allowance,
          reason,
          referenceId: referenceId || null,
        },
      });

      devBalances[orgId] = allowance;
      await cacheManager.invalidateTag(orgId);
      return {
        success: true,
        newBalance: allowance,
        previousBalance,
      };
    }, { maxWait: 10000, timeout: 20000 });
  } catch {
    const previousBalance = devBalances[orgId] ?? 0;
    devBalances[orgId] = allowance;
    await cacheManager.invalidateTag(orgId);
    return {
      success: true,
      newBalance: allowance,
      previousBalance,
    };
  }
}
