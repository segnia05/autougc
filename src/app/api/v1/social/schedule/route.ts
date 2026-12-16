import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/client";
import { releaseWeeklyUse } from "@/lib/billing/commercialLedger";
import { hasRole, isTenantContext, requireTenant, forbiddenResponse } from "@/lib/auth/requireTenant";
import { platformCredentialsConfigured } from "@/lib/social/oauth";
import { platformCanFetchMedia, scheduledTimeIsUsable } from "@/lib/social/publishPolicy";

const ScheduleRequestSchema = z.object({
  videoId: z.string().min(1),
  platforms: z.array(z.enum(["tiktok", "instagram", "youtube"])).min(1).optional(),
  socialAccountIds: z.array(z.string().min(1)).min(1).optional(),
  scheduledFor: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid ISO date string",
  }),
  caption: z.string().min(1, "Caption cannot be empty").max(2200, "Caption exceeds 2200 character limit"),
  hookAngle: z.string().optional(),
  requireApproval: z.boolean().optional(),
  socialAccountId: z.string().optional(),
}).refine((value) => Boolean(value.socialAccountIds?.length || value.platforms?.length || value.socialAccountId), {
  message: "Choose an account.",
});

export async function POST(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    if (!hasRole(authContext, "editor")) {
      return forbiddenResponse("Viewers cannot schedule posts.");
    }
    const orgId = authContext.orgId;

    const body = await request.json();
    const parsed = ScheduleRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation error", details: parsed.error.format() },
        { status: 400 }
      );
    }

    const {
      videoId: requestedVideoId,
      platforms,
      socialAccountIds,
      scheduledFor,
      caption,
      hookAngle,
      requireApproval = true,
      socialAccountId,
    } = parsed.data;

    const scheduledDate = new Date(scheduledFor);
    if (!scheduledTimeIsUsable(scheduledDate)) {
      return NextResponse.json(
        { success: false, error: { code: "TIME_INVALID", message: "Choose a time in the future." } },
        { status: 400 },
      );
    }

    const existingVideo = await prisma.video.findFirst({
      where: { id: requestedVideoId, organizationId: orgId },
    });
    if (!existingVideo || existingVideo.renderStatus !== "completed" || !existingVideo.videoUrl) {
      return NextResponse.json(
        { success: false, error: { code: "VIDEO_NOT_READY", message: "That video is not rendered for this workspace." } },
        { status: 400 },
      );
    }
    if (!platformCanFetchMedia(existingVideo.videoUrl)) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "MEDIA_NOT_PUBLIC",
            message: "This export can be downloaded, but it is not on a public HTTPS address, so it cannot be posted.",
          },
        },
        { status: 409 },
      );
    }

    const accounts = socialAccountIds?.length
      ? await prisma.socialAccount.findMany({
          where: { organizationId: orgId, isActive: true, id: { in: socialAccountIds } },
        })
      : socialAccountId
        ? [
            await prisma.socialAccount.findFirst({
              where: { organizationId: orgId, isActive: true, id: socialAccountId },
            }),
          ]
        : await Promise.all(
            (platforms ?? []).map((platform) =>
              prisma.socialAccount.findFirst({
                where: { organizationId: orgId, platform, isActive: true },
              }),
            ),
          );
    const expectedCount = socialAccountIds?.length || (socialAccountId ? 1 : platforms?.length ?? 0);
    const selected = accounts.filter((account): account is NonNullable<typeof account> => Boolean(account));
    if (selected.length !== expectedCount) {
      return NextResponse.json(
        { success: false, error: { code: "ACCOUNT_REQUIRED", message: "Connect an active account before scheduling." } },
        { status: 400 },
      );
    }

    for (const account of selected) {
      if (account.platform === "youtube") {
        return NextResponse.json(
          { success: false, error: { code: "PLATFORM_UNAVAILABLE", message: "YouTube posting is not available yet." } },
          { status: 400 },
        );
      }
      if (!platformCredentialsConfigured(account.platform)) {
        return NextResponse.json(
          {
            success: false,
            error: {
              code: "PLATFORM_UNAVAILABLE",
              message: `${account.platform} posting is not configured, so this post was not scheduled.`,
            },
          },
          { status: 503 },
        );
      }
    }

    const createdPosts = await prisma.$transaction(
      selected.map((account) =>
        prisma.scheduledPost.create({
          data: {
            videoId: existingVideo.id,
            organizationId: orgId,
            socialAccountId: account.id,
            caption,
            scheduledFor: scheduledDate,
            hookAngle: hookAngle || null,
            publishStatus: "pending",
            requireApproval,
            approvalStatus: requireApproval ? "awaiting_approval" : "none",
          },
        }),
      ),
    );

    return NextResponse.json({
      success: true,
      message: "The export is scheduled. It has not been posted.",
      posts: createdPosts.map((post) => ({
        id: post.id,
        platform: selected.find((account) => account.id === post.socialAccountId)?.platform,
        scheduledFor: post.scheduledFor,
        publishStatus: post.publishStatus,
        approvalStatus: post.approvalStatus,
      })),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Schedule error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    const orgId = authContext.orgId;

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get("accountId");
    const status = searchParams.get("status");

    try {
      const whereClause: Record<string, unknown> = { organizationId: orgId };
      if (accountId && accountId !== "all") {
        whereClause.socialAccountId = accountId;
      }
      if (status && status !== "all") {
        whereClause.publishStatus = status;
      }

      const posts = await prisma.scheduledPost.findMany({
        where: whereClause,
        include: {
          socialAccount: {
            select: {
              id: true,
              platform: true,
              accountHandle: true,
              accountNickname: true,
              isBurner: true,
            },
          },
          video: true,
          campaign: {
            select: {
              id: true,
              name: true,
              cadence: true,
            },
          },
        },
        orderBy: { scheduledFor: "asc" },
        take: 100,
      });

      return NextResponse.json({ success: true, posts });
    } catch (dbErr) {
      console.error("Scheduled post query failed", dbErr);
      return NextResponse.json(
        { success: false, error: { code: "SCHEDULE_UNAVAILABLE", message: "The schedule could not be loaded." } },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    console.error("Schedule request failed", error);
    return NextResponse.json(
      { success: false, error: { code: "SCHEDULE_FAILED", message: "The schedule request failed." } },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    if (!hasRole(authContext, "editor")) {
      return forbiddenResponse("Viewers cannot remove scheduled posts.");
    }

    const postId = request.nextUrl.searchParams.get("id");
    if (!postId) {
      return NextResponse.json(
        { success: false, error: { code: "VALIDATION_ERROR", message: "Post id is required." } },
        { status: 400 }
      );
    }

    const post = await prisma.scheduledPost.findFirst({
      where: { id: postId, organizationId: authContext.orgId },
    });
    if (!post) {
      return NextResponse.json(
        { success: false, error: { code: "NOT_FOUND", message: "Scheduled post not found." } },
        { status: 404 }
      );
    }
    if (post.publishStatus === "published" || post.publishStatus === "processing") {
      return NextResponse.json(
        { success: false, error: { code: "CONFLICT", message: "This post can no longer be removed from the schedule." } },
        { status: 409 }
      );
    }

    await releaseWeeklyUse(post.organizationId, post.videoId);
    await prisma.scheduledPost.delete({ where: { id: post.id } });
    return NextResponse.json({ success: true, deletedId: post.id });
  } catch (error) {
    console.error("Failed to delete scheduled post", error);
    return NextResponse.json(
      { success: false, error: { code: "DELETE_FAILED", message: "The post could not be removed." } },
      { status: 500 }
    );
  }
}
