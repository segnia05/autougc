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
import { checkRateLimit, createRateLimitResponse } from "@/lib/security/rateLimit";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { getValidAccessToken } from "@/lib/social/tokenManager";
import { publishToTikTok, isValidTikTokVideoUrl } from "@/lib/social/tiktok";
import { UsageReservationStatus } from "@prisma/client";

const PublishRequestSchema = z.object({
  videoId: z.string().uuid("Invalid video ID"),
  socialAccountId: z.string().uuid("Invalid social account ID"),
  caption: z
    .string()
    .min(1, "Caption cannot be empty")
    .max(2200, "Caption exceeds 2200 character limit"),
  disableDuet: z.boolean().optional(),
  disableComment: z.boolean().optional(),
  disableStitch: z.boolean().optional(),
});

type PublishRequest = z.infer<typeof PublishRequestSchema>;

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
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

    // 2. Rate limiting (10 publishes per hour per org)
    const publishLimit = checkRateLimit(`publish:${orgId}`, {
      limit: 10,
      windowSeconds: 3600,
    });
    if (!publishLimit.success) {
      return createRateLimitResponse(publishLimit);
    }

    // 3. Parse and validate request
    const body = await request.json();
    const parsed = PublishRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid request parameters",
            details: parsed.error.format(),
          },
        },
        { status: 400 }
      );
    }

    const { videoId, socialAccountId, caption, disableDuet, disableComment, disableStitch } = parsed.data;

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

    // 7. Check if platform is supported (Phase 8A: TikTok only)
    if (socialAccount.platform !== "tiktok") {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PLATFORM_NOT_SUPPORTED",
            message: `Publishing to ${socialAccount.platform} is not yet supported. Currently supports: TikTok.`,
          },
        },
        { status: 400 }
      );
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

    // 11. Publish to TikTok
    const publishResult = await publishToTikTok({
      accessToken: tokenResult.accessToken,
      videoUrl: video.videoUrl,
      caption,
      disableDuet,
      disableComment,
      disableStitch,
    });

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
            message: publishResult.error?.userMessage || "Failed to publish to TikTok",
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
        publishStatus: "processing", // TikTok processes async
        platformPostId: publishResult.publishId || null,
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

    // 15. Return success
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
