/**
 * Dashboard API
 * 
 * GET /api/v1/dashboard
 * Returns all dashboard data in a single request:
 * - Plan information and payment status
 * - Weekly allowance (unified across TikTok + Instagram)
 * - Library access (launch, subscriber, content packs)
 * - Connected social accounts
 * - Publishing history
 * - Recent projects
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit/middleware";
import { CacheService, CacheKeys, CacheTTL } from "@/lib/cache/redis";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { CommercialEntitlementStatus, EntitlementKind } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    // 1. Rate limiting (300 requests per hour for dashboard reads)
    const rateLimitResult = await checkRateLimit(request, 'reads');
    if (!rateLimitResult.success) {
      return rateLimitResponse(rateLimitResult);
    }

    // 2. Authenticate user
    const authContext = await getAuthContext(request);
    if (!authContext) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const orgId = authContext.orgId;

    // 3. Try cache first
    const cacheKey = CacheKeys.dashboard(orgId);
    const dashboardData = await CacheService.getOrCompute(
      cacheKey,
      async () => {
        // Cache miss - fetch from database
        return await fetchDashboardData(orgId);
      },
      { ttl: CacheTTL.dashboard }
    );

    return NextResponse.json(dashboardData);
  } catch (error) {
    console.error("[Dashboard API] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}

/**
 * Fetch all dashboard data from database
 * Extracted into separate function for caching
 */
async function fetchDashboardData(orgId: string) {
  // Fetch plan information
  const entitlementCheck = await EntitlementService.getEntitlementCheck(orgId);
    
  // Get detailed entitlement info
  const entitlements = await prisma.commercialEntitlement.findMany({
    where: {
      organizationId: orgId,
      status: CommercialEntitlementStatus.active,
    },
    orderBy: {
      purchasedAt: "desc",
    },
  });

  const lifetimeEntitlement = entitlements.find(e => e.kind === EntitlementKind.launch_library);
  const subscriptionEntitlement = entitlements.find(e => e.kind === EntitlementKind.subscription_library);
  const packEntitlements = entitlements.filter(e => e.kind === EntitlementKind.content_pack);

  // Format plan info
  const plan = formatPlanInfo(entitlementCheck, lifetimeEntitlement, subscriptionEntitlement);

  // Fetch weekly allowance
  const allowance = await EntitlementService.getWeeklyAllowance(orgId, "UTC");

  // Fetch library access details
  const libraryAccess = await getLibraryAccess(orgId, packEntitlements);

  // Fetch connected social accounts
  const socialAccounts = await prisma.socialAccount.findMany({
    where: {
      organizationId: orgId,
      isActive: true,
    },
    select: {
      id: true,
      platform: true,
      accountHandle: true,
      createdAt: true,
      isActive: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Fetch publishing history (last 50 posts)
  const publishingHistory = await prisma.scheduledPost.findMany({
    where: { organizationId: orgId },
    select: {
      id: true,
      videoId: true,
      caption: true,
      scheduledFor: true,
      publishStatus: true,
      postUrl: true,
      platformPostId: true,
      socialAccount: {
        select: {
          platform: true,
          accountHandle: true,
        },
      },
    },
    orderBy: { scheduledFor: "desc" },
    take: 50,
  });

  // Fetch recent projects (last 20)
  const projects = await prisma.videoProject.findMany({
    where: {
      organizationId: orgId,
      type: "reaction",
    },
    select: {
      id: true,
      title: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  // Get associated videos for projects
  const videos = await prisma.video.findMany({
    where: {
      organizationId: orgId,
    },
    select: {
      id: true,
      renderStatus: true,
      videoUrl: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  // Return combined dashboard data
  return {
    plan,
    allowance: {
      remaining: allowance.remaining,
      limit: allowance.limit,
      used: allowance.used,
      weekKey: allowance.weekKey,
      resetDate: allowance.resetDate.toISOString(),
    },
    library: libraryAccess,
    socialAccounts: socialAccounts.map(account => ({
      id: account.id,
      platform: account.platform,
      accountHandle: account.accountHandle,
      connectedAt: account.createdAt.toISOString(),
      isActive: account.isActive,
    })),
    publishingHistory: publishingHistory.map(post => ({
      id: post.id,
      videoId: post.videoId,
      platform: post.socialAccount.platform,
      accountHandle: post.socialAccount.accountHandle,
      caption: post.caption,
      scheduledFor: post.scheduledFor.toISOString(),
      publishStatus: post.publishStatus,
      postUrl: post.postUrl,
      platformPostId: post.platformPostId,
    })),
    projects: projects.map(project => ({
      id: project.id,
      title: project.title,
      createdAt: project.createdAt.toISOString(),
      updatedAt: project.updatedAt.toISOString(),
    })),
    videos: videos.map(video => ({
      id: video.id,
      renderStatus: video.renderStatus,
      videoUrl: video.videoUrl,
      createdAt: video.createdAt.toISOString(),
    })),
  };
}

/**
 * Format plan information for display
 */
      allowance: {
        remaining: allowance.remaining,
        limit: allowance.limit,
        used: allowance.used,
        weekKey: allowance.weekKey,
        resetDate: allowance.resetDate.toISOString(),
      },
      library: libraryAccess,
      socialAccounts: socialAccounts.map(account => ({
        id: account.id,
        platform: account.platform,
        accountHandle: account.accountHandle,
        connectedAt: account.createdAt.toISOString(),
        isActive: account.isActive,
      })),
      publishingHistory: publishingHistory.map(post => ({
        id: post.id,
        videoId: post.videoId,
        platform: post.socialAccount.platform,
        accountHandle: post.socialAccount.accountHandle,
        caption: post.caption,
        scheduledFor: post.scheduledFor.toISOString(),
        publishStatus: post.publishStatus,
        postUrl: post.postUrl,
        platformPostId: post.platformPostId,
      })),
      projects: projects.map(project => ({
        id: project.id,
        title: project.title,
        createdAt: project.createdAt.toISOString(),
        updatedAt: project.updatedAt.toISOString(),
      })),
      videos: videos.map(video => ({
        id: video.id,
        renderStatus: video.renderStatus,
        videoUrl: video.videoUrl,
        createdAt: video.createdAt.toISOString(),
      })),
  };
}

/**
 * Format plan information for display
 */
function formatPlanInfo(
  entitlementCheck: any,
  lifetimeEntitlement: any,
  subscriptionEntitlement: any
) {
  if (entitlementCheck.isLifetime && lifetimeEntitlement) {
    return {
      type: "lifetime" as const,
      status: "active" as const,
      title: "Lifetime Plan",
      amount: 149.99,
      currency: "USD",
      purchasedAt: lifetimeEntitlement.purchasedAt.toISOString(),
      description: "One-time payment · Permanent access",
    };
  } else if (entitlementCheck.isMonthlyActive && subscriptionEntitlement) {
    return {
      type: "monthly" as const,
      status: subscriptionEntitlement.periodEndsAt && new Date(subscriptionEntitlement.periodEndsAt) > new Date()
        ? "active"
        : "expired",
      title: "Monthly Plan",
      amount: 50,
      currency: "USD",
      purchasedAt: subscriptionEntitlement.purchasedAt.toISOString(),
      periodEndsAt: subscriptionEntitlement.periodEndsAt?.toISOString(),
      renewalDate: subscriptionEntitlement.periodEndsAt?.toISOString(),
      description: "Recurring monthly · Access while active",
    };
  } else {
    return {
      type: "none" as const,
      status: "inactive" as const,
      title: "No Active Plan",
      description: "Upgrade to access the reaction library",
    };
  }
}

/**
 * Get library access details including content packs
 */
async function getLibraryAccess(orgId: string, packEntitlements: any[]) {
  const hasLaunchLibrary = packEntitlements.some(e => e.kind === EntitlementKind.launch_library);
  const hasSubscriberLibrary = packEntitlements.some(e => e.kind === EntitlementKind.subscription_library);

  // Get purchased packs with batch details
  const purchasedPackIds = packEntitlements
    .filter(e => e.kind === EntitlementKind.content_pack && e.batchId)
    .map(e => e.batchId);

  const purchasedPacks = await prisma.releaseBatch.findMany({
    where: {
      id: { in: purchasedPackIds },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      polarProductId: true,
      _count: {
        select: {
          assetLinks: true,
        },
      },
    },
  });

  const purchasedPacksWithDetails = purchasedPacks.map(pack => {
    const entitlement = packEntitlements.find(e => e.batchId === pack.id);
    return {
      batchId: pack.id,
      title: pack.title,
      slug: pack.slug,
      assetCount: pack._count.assetLinks,
      purchasedAt: entitlement?.purchasedAt.toISOString(),
      amount: 30, // Content packs are $30
    };
  });

  // Get available packs (published but not purchased)
  const availablePacks = await prisma.releaseBatch.findMany({
    where: {
      status: "published",
      id: { notIn: purchasedPackIds },
    },
    select: {
      id: true,
      title: true,
      slug: true,
      polarProductId: true,
      _count: {
        select: {
          assetLinks: true,
        },
      },
    },
    orderBy: { publishedAt: "desc" },
    take: 10,
  });

  const availablePacksWithDetails = availablePacks.map(pack => ({
    batchId: pack.id,
    title: pack.title,
    slug: pack.slug,
    assetCount: pack._count.assetLinks,
    polarProductId: pack.polarProductId,
    amount: 30,
  }));

  return {
    hasLaunchLibrary,
    hasSubscriberLibrary,
    purchasedPacks: purchasedPacksWithDetails,
    availablePacks: availablePacksWithDetails,
  };
}
