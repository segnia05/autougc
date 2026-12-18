import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { isTenantContext, requireTenant } from "@/lib/auth/requireTenant";
import { kickRenderQueue } from "@/lib/video/renderQueue";

export async function GET(request: NextRequest) {
  const authContext = await requireTenant(request);
  if (!isTenantContext(authContext)) {
    return authContext;
  }

  const jobId = request.nextUrl.searchParams.get("jobId");
  const videoId = request.nextUrl.searchParams.get("videoId");
  if (!jobId && !videoId) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "jobId or videoId is required." } },
      { status: 400 }
    );
  }

  const job = await prisma.renderJob.findFirst({
    where: {
      organizationId: authContext.orgId,
      OR: [
        jobId ? { id: jobId } : undefined,
        videoId ? { videoId } : undefined,
      ].filter((item): item is { id: string } | { videoId: string } => Boolean(item)),
    },
  });

  if (!job) {
    return NextResponse.json(
      { success: false, error: { code: "NOT_FOUND", message: "Render job not found." } },
      { status: 404 }
    );
  }

  if (job.status === "queued") {
    kickRenderQueue();
  }

  const video = await prisma.video.findFirst({
    where: { id: job.videoId, organizationId: authContext.orgId },
    select: { videoUrl: true, durationSeconds: true, renderStatus: true },
  });

  // Fetch allowance reservation status
  const reservation = await prisma.usageReservation.findUnique({
    where: {
      organizationId_videoId: {
        organizationId: authContext.orgId,
        videoId: job.videoId
      }
    },
    select: { status: true, updatedAt: true },
  });

  if (job.status === "completed" && video?.videoUrl) {
    return NextResponse.json({
      success: true,
      status: "completed",
      progress: 100,
      result: {
        videoId: job.videoId,
        videoUrl: video.videoUrl,
        durationSeconds: Number(video.durationSeconds),
        narration:
          job.payload &&
          typeof job.payload === "object" &&
          (job.payload as { kind?: string }).kind === "reaction"
            ? "none"
            : undefined,
        allowanceStatus: reservation?.status || "unknown"
      },
      allowance: reservation ? {
        status: reservation.status,
        committedAt: reservation.status === "committed" ? reservation.updatedAt : null,
        releasedAt: reservation.status === "released" ? reservation.updatedAt : null
      } : undefined
    });
  }

  if (job.status === "completed") {
    return NextResponse.json(
      { success: false, status: "failed", error: "The render finished without a stored video file." },
      { status: 200 },
    );
  }

  if (job.status === "failed") {
    return NextResponse.json(
      { 
        success: false, 
        status: "failed", 
        error: job.errorMessage || "Rendering failed.",
        allowance: reservation ? {
          status: reservation.status,
          releasedAt: reservation.status === "released" ? reservation.updatedAt : null
        } : undefined
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    success: true,
    status: job.status,
    progress: job.status === "rendering" ? 60 : 5,
    allowance: reservation ? {
      status: reservation.status
    } : undefined
  });
}
