import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { hasRole, isTenantContext, requireTenant, forbiddenResponse } from "@/lib/auth/requireTenant";

function studioProjectId(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as { kind?: unknown; projectId?: unknown };
  if (record.kind !== "reaction" || typeof record.projectId !== "string") return null;
  return record.projectId;
}

type ExportVideo = {
  id: string;
  projectName: string;
  caption: string;
  durationSeconds: number;
  renderStatus: string;
  videoUrl: string | null;
  errorMessage: string | null;
  aspectRatio: string;
  createdAt: Date;
  studioProjectId: string | null;
  scheduledPosts: Array<{
    id: string;
    scheduledFor: Date;
    publishStatus: string;
    errorLog: string | null;
    createdAt: Date;
    socialAccount: { accountHandle: string; platform: string };
  }>;
};

function toExportRecord(video: ExportVideo) {
  const post = [...video.scheduledPosts].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())[0];
  return {
    id: video.id,
    projectName: video.projectName,
    caption: video.caption,
    durationSeconds: video.durationSeconds,
    renderStatus: video.renderStatus,
    videoUrl: video.videoUrl,
    errorMessage: video.errorMessage,
    aspectRatio: video.aspectRatio,
    createdAt: video.createdAt.toISOString(),
    studioProjectId: video.studioProjectId,
    scheduledSlot: post
      ? {
          id: post.id,
          scheduledFor: post.scheduledFor.toISOString(),
          accountHandle: post.socialAccount.accountHandle,
          platform: post.socialAccount.platform,
          publishStatus: post.publishStatus,
          errorLog: post.errorLog,
        }
      : null,
  };
}

export async function GET(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    const orgId = authContext.orgId;

    try {
      const requestedId = request.nextUrl.searchParams.get("id");
      if (requestedId) {
        const v = await prisma.video.findUnique({
          where: { id: requestedId },
          include: {
            script: true,
            project: true,
            scheduledPosts: { include: { socialAccount: true } },
          },
        });

        if (!v || v.organizationId !== orgId) {
          return NextResponse.json({ success: false, error: { code: "NOT_FOUND", message: "Video not found." } }, { status: 404 });
        }
        const job = await prisma.renderJob.findFirst({
          where: { videoId: v.id, organizationId: orgId },
          select: { payload: true },
        });
        return NextResponse.json({
          success: true,
          video: toExportRecord({
            id: v.id,
            projectName: v.project.name,
            caption: v.script.captionCopy || v.script.hookText,
            durationSeconds: Number(v.durationSeconds),
            renderStatus: v.renderStatus,
            videoUrl: v.videoUrl,
            errorMessage: v.errorMessage,
            aspectRatio: v.aspectRatio,
            createdAt: v.createdAt,
            studioProjectId: studioProjectId(job?.payload),
            scheduledPosts: v.scheduledPosts,
          }),
        });
      }

      const dbVideos = await prisma.video.findMany({
        where: { organizationId: orgId },
        include: {
          script: true,
          project: true,
          scheduledPosts: { include: { socialAccount: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });
      const jobs = await prisma.renderJob.findMany({
        where: { organizationId: orgId, videoId: { in: dbVideos.map((video) => video.id) } },
        select: { videoId: true, payload: true },
      });
      const studioIds = new Map(jobs.map((job) => [job.videoId, studioProjectId(job.payload)]));

      return NextResponse.json({
        success: true,
        videos: dbVideos.map((video) =>
          toExportRecord({
            id: video.id,
            projectName: video.project.name,
            caption: video.script.captionCopy || video.script.hookText,
            durationSeconds: Number(video.durationSeconds),
            renderStatus: video.renderStatus,
            videoUrl: video.videoUrl,
            errorMessage: video.errorMessage,
            aspectRatio: video.aspectRatio,
            createdAt: video.createdAt,
            studioProjectId: studioIds.get(video.id) ?? null,
            scheduledPosts: video.scheduledPosts,
          }),
        ),
      });
    } catch (dbErr) {
      console.error("Video query failed", dbErr);
      return NextResponse.json(
        { success: false, error: { code: "VIDEOS_UNAVAILABLE", message: "Videos could not be loaded." } },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch videos";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authContext = await requireTenant(request);
    if (!isTenantContext(authContext)) {
      return authContext;
    }
    const orgId = authContext.orgId;

    if (!hasRole(authContext, "editor")) {
      return forbiddenResponse("Viewers cannot remove exports.");
    }

    const { searchParams } = new URL(request.url);
    const videoId = searchParams.get("videoId");

    if (!videoId) {
      return NextResponse.json({ success: false, error: "videoId is required" }, { status: 400 });
    }

    const video = await prisma.video.findFirst({
      where: { id: videoId, organizationId: orgId },
    });

    if (!video) {
      return NextResponse.json({ success: false, error: "Video not found or access denied" }, { status: 404 });
    }

    const livePost = await prisma.scheduledPost.findFirst({
      where: { videoId, organizationId: orgId, publishStatus: { in: ["published", "processing"] } },
    });
    if (livePost) {
      return NextResponse.json(
        {
          success: false,
          error: "This export is posting or already posted. Removing it here does not delete the post on the platform.",
        },
        { status: 409 },
      );
    }

    await prisma.scheduledPost.deleteMany({ where: { videoId, organizationId: orgId } });
    await prisma.video.delete({ where: { id: videoId } });

    return NextResponse.json({ success: true, deletedVideoId: videoId });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete video";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
