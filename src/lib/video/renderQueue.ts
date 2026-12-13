import fs from "fs";
import os from "os";
import path from "path";
import { spawn } from "child_process";
import { prisma } from "@/db/client";
import { Prisma } from "@prisma/client";
import { renderReactionVideo, renderUgcVideo } from "@/lib/video/renderEngine";
import { synthesizeVoiceover } from "@/lib/audio/ttsProvider";
import { uploadMediaBuffer } from "@/lib/storage/mediaStorage";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";
import { releaseRenderCredit } from "@/lib/billing/credits";
import { logger } from "@/lib/observability/logger";
import { isProbablyMp4 } from "@/lib/video/mp4Check";
import { reactionFrameCount, type ReactionTextElement, type ReactionCompositionProps } from "@/remotion/compositions/ReactionComposition";
import { downloadLibraryObject } from "@/lib/storage/libraryObjects";
import type { VideoRenderJobData } from "@/lib/video/videoWorker";

export type ReactionRenderPayload = {
  kind: "reaction";
  videoId: string;
  orgId: string;
  userId: string;
  planTier: string;
  projectId: string;
  originalKey: string;
  width: number;
  height: number;
  durationMs: number;
  elements: ReactionTextElement[];
  captions?: ReactionCompositionProps["captions"];
};

function isReactionPayload(payload: unknown): payload is ReactionRenderPayload {
  return Boolean(payload && typeof payload === "object" && (payload as { kind?: string }).kind === "reaction");
}

let pumping = false;

export async function saveRenderJob(data: VideoRenderJobData): Promise<void> {
  await prisma.renderJob.upsert({
    where: { videoId: data.videoId },
    update: {
      status: "queued",
      payload: data as unknown as Prisma.InputJsonValue,
      errorMessage: null,
    },
    create: {
      id: data.videoId,
      organizationId: data.orgId,
      videoId: data.videoId,
      status: "queued",
      payload: data as unknown as Prisma.InputJsonValue,
    },
  });
}

function workerIsAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export function kickRenderQueue(): void {
  const lockPath = path.join(os.tmpdir(), "autougc-render-worker.json");
  try {
    const existing = JSON.parse(fs.readFileSync(lockPath, "utf8")) as { pid?: number };
    if (existing.pid && workerIsAlive(existing.pid)) return;
  } catch {
    // No live worker is recorded.
  }
  const child = spawn("npx", ["tsx", "scripts/renderWorker.ts"], {
    cwd: process.cwd(),
    detached: true,
    stdio: "ignore",
    shell: true,
    windowsHide: true,
    env: process.env,
  });
  child.unref();
}

export async function failStaleRenderJobs(maxAgeMs = 15 * 60 * 1000): Promise<number> {
  const cutoff = new Date(Date.now() - maxAgeMs);
  const stale = await prisma.renderJob.findMany({
    where: { status: "rendering", updatedAt: { lt: cutoff } },
    select: { id: true, videoId: true, organizationId: true },
  });
  for (const job of stale) {
    const claim = await prisma.renderJob.updateMany({
      where: { id: job.id, status: "rendering" },
      data: { status: "failed", errorMessage: "The render timed out. Start it again." },
    });
    if (claim.count === 0) continue;
    await prisma.video.updateMany({
      where: { id: job.videoId, renderStatus: "rendering" },
      data: { renderStatus: "failed", errorMessage: "The render timed out. Start it again." },
    });
    
    // Release allowance using UsageLedgerService
    const released = await UsageLedgerService.releaseAllowance(
      job.organizationId,
      job.videoId
    );
    
    if (!released.success) {
      logger.error("Failed to release allowance for stale job", {
        jobId: job.id,
        videoId: job.videoId,
        orgId: job.organizationId,
        error: released.error
      });
    }
    
    await releaseRenderCredit(job.organizationId, job.videoId).catch(() => undefined);
  }
  return stale.length;
}

export async function pumpRenderQueue(): Promise<boolean> {
  if (pumping) return false;
  pumping = true;
  let worked = false;
  try {
    for (let n = 0; n < 2; n += 1) {
      const next = await prisma.renderJob.findFirst({
        where: { status: "queued" },
        orderBy: { createdAt: "asc" },
      });
      if (!next) break;
      const claim = await prisma.renderJob.updateMany({
        where: { id: next.id, status: "queued" },
        data: { status: "rendering" },
      });
      if (claim.count === 0) continue;
      worked = true;
      await runClaimedJob(next.id);
    }
  } catch (error) {
    logger.error("Render queue pump failed", error);
  } finally {
    pumping = false;
  }
  return worked;
}

async function runClaimedJob(jobId: string): Promise<void> {
  const job = await prisma.renderJob.findUnique({ where: { id: jobId } });
  if (!job) return;
  if (isReactionPayload(job.payload)) {
    await runReactionJob(job.id, job.payload);
    return;
  }
  const data = job.payload as unknown as VideoRenderJobData;

  try {
    await prisma.video.update({
      where: { id: data.videoId },
      data: { renderStatus: "rendering", renderJobId: job.id },
    });

    const fullScript = `${data.hookText} ${data.bodyText} ${data.ctaText}`;
    const synth = await synthesizeVoiceover(fullScript, data.voiceId);
    const rendered = await renderUgcVideo(data.videoId, {
      brandName: data.brandName,
      hookText: data.hookText,
      bodyText: data.bodyText,
      ctaText: data.ctaText,
      brandColor: "#C24E32",
      productImageUrl: data.productImageUrl,
      screenshotUrl: data.screenshotUrl,
      videoUrl: data.videoUrl,
      hookStickerType: data.hookStickerType || "tiktok_question",
      showHookSticker: data.showHookSticker ?? true,
      showCtaSticker: data.showCtaSticker ?? true,
      words: synth.words,
    });

    const file = await fs.promises.readFile(rendered.outputPath);
    const stored = await uploadMediaBuffer(file, {
      contentType: "video/mp4",
      folder: "renders",
      filename: `${data.videoId}.mp4`,
    });

    if (stored.storageProvider === "s3_r2") {
      await fs.promises.unlink(rendered.outputPath).catch(() => undefined);
    }

    await prisma.video.update({
      where: { id: data.videoId },
      data: {
        renderStatus: "completed",
        videoUrl: stored.url,
        durationSeconds: rendered.durationSeconds,
        hasWatermark: data.planTier === "free",
        errorMessage: null,
      },
    });
    await prisma.renderJob.update({
      where: { id: job.id },
      data: { status: "completed", errorMessage: null },
    });
  } catch (error) {
    const message = "The video could not be rendered.";
    logger.error("Render job failed", error);
    await prisma.video.update({
      where: { id: data.videoId },
      data: { renderStatus: "failed", errorMessage: message },
    }).catch(() => undefined);
    await prisma.renderJob.update({
      where: { id: job.id },
      data: { status: "failed", errorMessage: message },
    }).catch(() => undefined);
    await releaseRenderCredit(data.orgId, data.videoId).catch(() => undefined);
  }
}

async function runReactionJob(jobId: string, data: ReactionRenderPayload): Promise<void> {
  try {
    await prisma.video.update({
      where: { id: data.videoId },
      data: { renderStatus: "rendering", renderJobId: jobId },
    });

    const frames = reactionFrameCount(data.durationMs);
    if (!frames) {
      throw new Error("This clip is outside the supported duration.");
    }
    const sourcePath = path.join(os.tmpdir(), `autougc-source-${data.videoId}.mp4`);
    await downloadLibraryObject(data.originalKey, sourcePath);

    try {
      const rendered = await renderReactionVideo(
        data.videoId,
        { videoUrl: sourcePath, elements: data.elements, captions: data.captions ?? [], silent: true },
        { durationInFrames: frames, width: data.width, height: data.height },
      );
      const file = await fs.promises.readFile(rendered.outputPath);
      if (!isProbablyMp4(file) || file.length < 1024) {
        throw new Error("The render did not produce a valid MP4.");
      }

      const stored = await uploadMediaBuffer(file, {
        contentType: "video/mp4",
        folder: "renders",
        filename: `${data.videoId}.mp4`,
      });
      if (stored.storageProvider === "s3_r2") {
        await fs.promises.unlink(rendered.outputPath).catch(() => undefined);
      }

      await prisma.video.update({
        where: { id: data.videoId },
        data: {
          renderStatus: "completed",
          videoUrl: stored.url,
          audioUrl: null,
          durationSeconds: rendered.durationSeconds,
          hasWatermark: data.planTier === "free",
          errorMessage: null,
        },
      });
      await prisma.renderJob.update({
        where: { id: jobId },
        data: { status: "completed", errorMessage: null },
      });
      
      // Commit allowance using UsageLedgerService
      const committed = await UsageLedgerService.commitAllowance(
        data.orgId,
        data.videoId
      );
      
      if (!committed.success) {
        logger.warn("Failed to commit allowance after successful render", {
          jobId,
          videoId: data.videoId,
          orgId: data.orgId,
          error: committed.error
        });
      }
    } finally {
      await fs.promises.unlink(sourcePath).catch(() => undefined);
    }
  } catch (error) {
    const message = (error instanceof Error ? error.message : "The reaction video could not be rendered.")
      .replace(/https?:\/\/\S+/g, "[storage-url]")
      .slice(0, 500);
    logger.error("Reaction render failed", error);
    await prisma.video.update({
      where: { id: data.videoId },
      data: { renderStatus: "failed", errorMessage: message },
    }).catch(() => undefined);
    await prisma.renderJob.update({
      where: { id: jobId },
      data: { status: "failed", errorMessage: message },
    }).catch(() => undefined);
    
    // Release allowance using UsageLedgerService
    const released = await UsageLedgerService.releaseAllowance(
      data.orgId,
      data.videoId
    );
    
    if (!released.success) {
      logger.error("Failed to release allowance after render failure", {
        jobId,
        videoId: data.videoId,
        orgId: data.orgId,
        error: released.error
      });
    }
    
    await releaseRenderCredit(data.orgId, data.videoId).catch(() => undefined);
  }
}
