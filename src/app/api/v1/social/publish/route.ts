/**
 * Social Publishing API
 * 
 * POST /api/v1/social/publish
 * Immediately publish a rendered video to TikTok (or Instagram in Phase 8B)
 * 
 * Key features:
 * - Shared allowance with export (export + publish same video = 1 charge, not 2)
 * - Automatic token refresh
 * - TikTok Content Posting API integration
 * - Idempotent allowance reservations
 * - Cross-tenant isolation
 */

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/client";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { checkRateLimit, rateLimitResponse } from "@/lib/ratelimit/middleware";
import { socialPublishSchema } from "@/lib/validation/schemas";
import { validateRequest, validationErrorResponse } from "@/lib/validation/middleware";
import { CacheInvalidation } from "@/lib/cache/redis";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { getValidAccessToken } from "@/lib/social/tokenManager";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { publishToTikTok, isValidTikTokVideoUrl } from "@/lib/social/tiktok";
import { publishToInstagram, isValidInstagramVideoUrl } from "@/lib/social/instagram";
import { UsageReservationStatus } from "@prisma/client";

export async function POST(request: NextRequest) {
  try {
    // 1. Rate limiting (10 publishes per hour per user)
    const rateLimitResult = await checkRateLimit(request, 'socialPublish');
    if (!rateLimitResult.success) {
      return rateLimitResponse(rateLimitResult);
    }

    // 2. Authenticate user
    const authContext = await getAuthContext(request);
    if (!authContext) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required.",
          },
        },
        { status: 401 }
      );
    }

    const orgId = authContext.orgId;

    // 3. Validate request body
    const validation = await validateRequest(request, socialPublishSchema);
    if (!validation.success) {
      return validationErrorResponse(validation.errors!);
    }

    const parsed = validation.data!;
    const { videoId, platform, caption, disableComment = false, disableDuet = false, disableStitch = false } = parsed;
    const account = await prisma.socialAccount.findFirst({
      where: { organizationId: orgId, platform, isActive: true },
      select: { id: true },
    });
    const socialAccountId = account?.id;
    if (!socialAccountId) {
      return NextResponse.json(
        { success: false, error: { code: "ACCOUNT_NOT_FOUND", message: "Connect a social account before publishing." } },
        { status: 404 },
      );
    }

    // 4. Validate video belongs to organization and is ready
    const video = await prisma.video.findFirst({
      where: {
        id: videoId,
        organizationId: orgId,
      },
    });

    if (!video) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VIDEO_NOT_FOUND",
            message: "Video not found or access denied.",
          },
        },
        { status: 404 }
      );
    }

    if (video.renderStatus !== "completed" || !video.videoUrl) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VIDEO_NOT_READY",
            message: "Video is not ready for publishing. Please wait for rendering to complete.",
          },
        },
        { status: 400 }
      );
    }

    const renderJob = await prisma.renderJob.findFirst({
      where: { videoId: video.id, organizationId: orgId },
      select: { payload: true },
    });
    const sourceProjectId = renderJob?.payload && typeof renderJob.payload === "object" && "projectId" in renderJob.payload
      ? String((renderJob.payload as { projectId?: string }).projectId || "")
      : "";
    if (sourceProjectId) {
      const sourceProject = await prisma.videoProject.findFirst({
        where: { id: sourceProjectId, organizationId: orgId },
        select: { sourceAssetId: true },
      });
      if (sourceProject?.sourceAssetId && !isPlatformAdmin(authContext.userId)) {
        const sourceAccess = await EntitlementService.checkAssetAccess(orgId, sourceProject.sourceAssetId);
        if (!sourceAccess.canAccess) {
          return NextResponse.json(
            { success: false, error: { code: "PLAN_REQUIRED", message: sourceAccess.reason || "This clip is not included in your plan." } },
            { status: 403 },
          );
        }
      }
    }

    // 5. Validate video URL is public HTTPS (required by TikTok)
    if (!isValidTikTokVideoUrl(video.videoUrl)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VIDEO_NOT_PUBLIC",
            message: "Video must be publicly accessible via HTTPS to publish to social media.",
          },
        },
        { status: 400 }
      );
    }

    // 6. Validate social account belongs to organization
    const socialAccount = await prisma.socialAccount.findFirst({
      where: {
        id: socialAccountId,
        organizationId: orgId,
        isActive: true,
      },
    });

    if (!socialAccount) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "ACCOUNT_NOT_FOUND",
            message: "Social account not found or disconnected. Please reconnect your account.",
          },
        },
        { status: 404 }
      );
    }

    // 7. Check if platform is supported (Phase 8A/8B: TikTok + Instagram)
    if (socialAccount.platform !== "tiktok" && socialAccount.platform !== "instagram") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PLATFORM_NOT_SUPPORTED",
            message: `Publishing to ${socialAccount.platform} is not yet supported. Currently supports: TikTok, Instagram.`,
          },
        },
        { status: 400 }
      );
    }

    // 7b. Instagram-specific validation
    if (socialAccount.platform === "instagram") {
      if (!socialAccount.platformUserId) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "ACCOUNT_NOT_CONFIGURED",
              message: "Instagram Business Account ID not found. Please reconnect your account.",
            },
          },
          { status: 400 }
        );
      }

      // Instagram requires public HTTPS URLs
      if (!isValidInstagramVideoUrl(video.videoUrl)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "VIDEO_NOT_PUBLIC",
              message: "Video must be publicly accessible via HTTPS to publish to Instagram.",
            },
          },
          { status: 400 }
        );
      }
    }

    // 8. Check organization has active plan
    const planValidation = await EntitlementService.validateHasActiveplan(orgId);
    if (!planValidation.valid) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "NO_ACTIVE_PLAN",
            message: planValidation.error || "Active plan required to publish videos.",
          },
        },
        { status: 403 }
      );
    }

    // ============================================================================
    // 9. SHARED ALLOWANCE VALIDATION (Core business logic)
    // ============================================================================
    // Check if video already has a reservation from prior export or publish
    // If committed: No new allowance needed (export already charged)
    // If reserved: Use existing reservation
    // If released or none: Reserve new allowance
    // ============================================================================

    const existingReservation = await UsageLedgerService.getReservationByVideoId(
      orgId,
      videoId
    );

    let reservationId: string | undefined;
    let allowanceUsed = false;

    if (existingReservation) {
      if (existingReservation.status === UsageReservationStatus.committed) {
        // Video was successfully exported/published before
        // No new allowance needed - shared allowance rule
        console.log(`[Publish] Video ${videoId} already has committed allowance, no new charge`);
        reservationId = existingReservation.id;
        allowanceUsed = false;
      } else if (existingReservation.status === UsageReservationStatus.reserved) {
        // Export in progress or prior publish attempt reserved allowance
        // Use existing reservation, don't create new one
        console.log(`[Publish] Video ${videoId} has reserved allowance, using existing`);
        reservationId = existingReservation.id;
        allowanceUsed = true;
      } else {
        // Released: Prior operation failed, reserve new allowance
        console.log(`[Publish] Video ${videoId} has released allowance, reserving new`);
        const reservation = await UsageLedgerService.reserveAllowance(
          orgId,
          videoId,
          `publish_to_${socialAccount.platform}`,
          "UTC"
        );

        if (!reservation.success) {
          const allowanceInfo = await EntitlementService.getWeeklyAllowance(orgId, "UTC");
          return NextResponse.json(
            {
              success: false,
              error: {
                code: "ALLOWANCE_EXHAUSTED",
                message: reservation.error || "Weekly allowance exhausted",
              },
              allowance: {
                remaining: allowanceInfo.remaining,
                limit: allowanceInfo.limit,
                used: allowanceInfo.used,
                resetDate: allowanceInfo.resetDate.toISOString(),
              },
            },
            { status: 429 }
          );
        }

        reservationId = reservation.reservationId;
        allowanceUsed = true;
      }
    } else {
      // No prior reservation: First action is publish (no prior export)
      // Reserve new allowance
      console.log(`[Publish] Video ${videoId} has no prior allowance, reserving new`);
      const reservation = await UsageLedgerService.reserveAllowance(
        orgId,
        videoId,
        `publish_to_${socialAccount.platform}`,
        "UTC"
      );

      if (!reservation.success) {
        const allowanceInfo = await EntitlementService.getWeeklyAllowance(orgId, "UTC");
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "ALLOWANCE_EXHAUSTED",
              message: reservation.error || "Weekly allowance exhausted",
            },
            allowance: {
              remaining: allowanceInfo.remaining,
              limit: allowanceInfo.limit,
              used: allowanceInfo.used,
              resetDate: allowanceInfo.resetDate.toISOString(),
            },
          },
          { status: 429 }
        );
      }

      reservationId = reservation.reservationId;
      allowanceUsed = true;
    }

    // 10. Get valid access token (auto-refresh if needed)
    const tokenResult = await getValidAccessToken(socialAccountId, orgId);

    if (!tokenResult) {
      // Token refresh failed or account invalid
      // Release reservation if we just created it
      if (reservationId && allowanceUsed && existingReservation?.status !== UsageReservationStatus.reserved) {
        await UsageLedgerService.releaseReservation(reservationId);
      }

      return NextResponse.json(
        {
          success: false,
          error: {
            code: "TOKEN_EXPIRED",
            message: "Your TikTok session has expired. Please reconnect your account.",
          },
        },
        { status: 401 }
      );
    }

    // 11. Publish to platform (TikTok or Instagram)
    let publishResult: any;
    let platformPostId: string | null = null;
    let postUrl: string | null = null;
    let publishStatus: "processing" | "published" = "processing";

    if (socialAccount.platform === "tiktok") {
      publishResult = await publishToTikTok({
        accessToken: tokenResult.accessToken,
        videoUrl: video.videoUrl,
        caption,
        disableDuet,
        disableComment,
        disableStitch,
      });

      if (publishResult.success) {
        platformPostId = publishResult.publishId || null;
        publishStatus = "processing"; // TikTok processes async
      }
    } else if (socialAccount.platform === "instagram") {
      publishResult = await publishToInstagram({
        accessToken: tokenResult.accessToken,
        igUserId: socialAccount.platformUserId,
        videoUrl: video.videoUrl,
        caption,
      });

      if (publishResult.success) {
        platformPostId = publishResult.mediaId || null;
        postUrl = publishResult.permalink || null;
        publishStatus = "published"; // Instagram publishes synchronously
      }
    }

    if (!publishResult.success) {
      // Publish failed - release reservation if we created it
      if (reservationId && allowanceUsed && existingReservation?.status !== UsageReservationStatus.reserved) {
        await UsageLedgerService.releaseReservation(reservationId);
      }

      return NextResponse.json(
        {
          success: false,
          error: {
            code: publishResult.error?.code || "PUBLISH_FAILED",
            message: publishResult.error?.userMessage || `Failed to publish to ${socialAccount.platform}`,
          },
        },
        { status: 500 }
      );
    }

    // 12. Create ScheduledPost record
    const scheduledPost = await prisma.scheduledPost.create({
      data: {
        videoId: video.id,
        organizationId: orgId,
        socialAccountId: socialAccount.id,
        caption,
        scheduledFor: new Date(), // Immediate publish
        publishStatus,
        platformPostId,
        postUrl,
        requireApproval: false,
        approvalStatus: "none",
      },
    });

    // 13. Commit reservation (permanently consume allowance)
    if (reservationId && allowanceUsed) {
      await UsageLedgerService.commitReservation(reservationId);
    }

    // 14. Get updated allowance info
    const allowanceInfo = await EntitlementService.getWeeklyAllowance(orgId, "UTC");

    // 15. Invalidate cached data (dashboard, allowance, publish history)
    await CacheInvalidation.onPublish(orgId);

    // 16. Return success
    return NextResponse.json(
      {
        success: true,
        scheduledPostId: scheduledPost.id,
        platformPostId: publishResult.publishId,
        platform: socialAccount.platform,
        allowanceUsed,
        allowance: {
          remaining: allowanceInfo.remaining,
          limit: allowanceInfo.limit,
          used: allowanceInfo.used,
          resetDate: allowanceInfo.resetDate.toISOString(),
        },
        message: allowanceUsed
          ? `Video published to TikTok. ${allowanceInfo.remaining} publishes remaining this week.`
          : `Video published to TikTok. No additional allowance used (already charged for export).`,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("[Publish API] Error:", error);
    const message = error instanceof Error ? error.message : "Publish error";
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "An unexpected error occurred while publishing.",
        },
      },
      { status: 500 }
    );
  }
}
