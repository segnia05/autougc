import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { isTenantContext, requireTenant } from "@/lib/auth/requireTenant";

export async function GET(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    const orgId = authContext.orgId;

    const socialAccounts = await prisma.socialAccount.findMany({
      where: { organizationId: orgId, isActive: true },
      select: {
        id: true,
        platform: true,
        accountHandle: true,
        accountNickname: true,
        isBurner: true,
      },
    });

    const publishedPosts = await prisma.scheduledPost.findMany({
      where: {
        organizationId: orgId,
        publishStatus: "published",
      },
      include: {
        socialAccount: true,
        video: { include: { script: true } },
      },
      orderBy: { scheduledFor: "desc" },
      take: 100,
    });

    let totalViews = 0;
    let totalLikes = 0;
    let totalShares = 0;
    let totalComments = 0;
    let totalWatchTimeSeconds = 0;

    for (const post of publishedPosts) {
      totalViews += post.views;
      totalLikes += post.likes;
      totalShares += post.shares;
      totalComments += post.comments;
      totalWatchTimeSeconds += Number(post.watchTimeSeconds || 0);
    }

    const accountsBreakdown = socialAccounts.map((account) => {
      const accountPosts = publishedPosts.filter((post) => post.socialAccountId === account.id);
      return {
        id: account.id,
        platform: account.platform,
        accountHandle: account.accountHandle,
        postsCount: accountPosts.length,
        metricsSource: "not_synced" as const,
      };
    });

    const scheduledCount = await prisma.scheduledPost.count({
      where: { organizationId: orgId, publishStatus: { in: ["pending", "processing", "failed"] } },
    });

    return NextResponse.json({
      success: true,
      overview: {
        totalViews,
        totalLikes,
        totalShares,
        totalComments,
        totalWatchTimeSeconds,
        engagementRate: null,
        publishedPostsCount: publishedPosts.length,
        scheduledCount,
        metricsSource: "not_synced",
      },
      accounts: accountsBreakdown,
      posts: publishedPosts.map((post) => ({
        id: post.id,
        caption: post.caption,
        hookAngle: post.hookAngle || null,
        hookText: post.video?.script?.hookText || null,
        scheduledFor: post.scheduledFor.toISOString(),
        postUrl: post.postUrl,
        videoUrl: post.video?.videoUrl || null,
        views: post.views,
        likes: post.likes,
        shares: post.shares,
        comments: post.comments,
        watchTimeSeconds: Number(post.watchTimeSeconds || 0),
        platform: post.socialAccount.platform,
        accountHandle: post.socialAccount.accountHandle,
        thumbnailUrl: post.video?.thumbnailUrl || null,
        durationSeconds: Number(post.video?.durationSeconds || 0),
      })),
    });
  } catch (error: unknown) {
    console.error("Analytics query failed", error);
    return NextResponse.json(
      { success: false, error: { code: "ANALYTICS_UNAVAILABLE", message: "Analytics could not be loaded." } },
      { status: 500 }
    );
  }
}
