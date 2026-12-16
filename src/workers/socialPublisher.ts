import { prisma } from "@/db/client";
import { commitWeeklyUse, releaseWeeklyUse } from "@/lib/billing/commercialLedger";
import { decryptToken, encryptToken } from "@/lib/social/crypto";
import { refreshOAuthToken, SocialPlatform } from "@/lib/social/oauth";
import { platformCanFetchMedia, publicPublishError } from "@/lib/social/publishPolicy";
import { httpsPostUrl, instagramContainerStatus, settlePublish, tokenNeedsRefresh, type ReservationState } from "@/lib/social/publishSettlement";

function readStoredToken(encryptedToken: string): string | null {
  try {
    return decryptToken(encryptedToken);
  } catch {
    return null;
  }
}

export interface PublishResult {
  success: boolean;
  platformPostId?: string;
  postUrl?: string;
  error?: string;
  retryable?: boolean;
}

export function tikTokPublishResult(body: unknown): PublishResult {
  const record = body && typeof body === "object" ? body as { data?: { publish_id?: unknown }; error?: { message?: unknown } } : {};
  const publishId = record.data?.publish_id;
  if (typeof publishId !== "string" || !publishId) {
    const message = typeof record.error?.message === "string" ? record.error.message : "TikTok did not return a publish id. The video was not posted.";
    return { success: false, error: publicPublishError(message) };
  }
  const shareUrl = record.data && typeof record.data === "object" && "share_url" in record.data
    ? httpsPostUrl((record.data as { share_url?: unknown }).share_url)
    : null;
  return { success: true, platformPostId: publishId, postUrl: shareUrl ?? undefined };
}

export function instagramPublishResult(body: unknown): PublishResult {
  const id = body && typeof body === "object" && "id" in body ? (body as { id?: unknown }).id : undefined;
  if (typeof id !== "string" || !id) {
    return { success: false, error: "Instagram did not return a media id. The reel was not posted." };
  }
  const permalink = body && typeof body === "object" && "permalink" in body ? (body as { permalink?: unknown }).permalink : undefined;
  return { success: true, platformPostId: id, postUrl: httpsPostUrl(permalink) ?? undefined };
}

function mediaReady(videoUrl: string): PublishResult | null {
  if (!platformCanFetchMedia(videoUrl)) {
    return { success: false, error: "The export is not on a public HTTPS address, so it was not posted." };
  }
  return null;
}

/**
 * Dispatches a vertical video to TikTok Content Posting API.
 */
export async function dispatchToTikTok(
  encryptedToken: string,
  videoUrl: string,
  caption: string
): Promise<PublishResult> {
  const token = readStoredToken(encryptedToken);
  if (!token) {
    return { success: false, error: "The TikTok token stored for this account cannot be decrypted." };
  }
  if (!process.env.TIKTOK_CLIENT_KEY || token.startsWith("mock_")) {
    return { success: false, error: "TikTok publishing credentials are not configured." };
  }
  const blocked = mediaReady(videoUrl);
  if (blocked) return blocked;

  // Official TikTok Direct Post API
  const response = await fetch("https://open.tiktokapis.com/v2/post/publish/video/init/", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      post_info: {
        title: caption.substring(0, 150),
        privacy_level: process.env.TIKTOK_PRIVACY_LEVEL || "SELF_ONLY",
        disable_duet: false,
        disable_stitch: false,
        disable_comment: false,
        video_cover_timestamp_ms: 1000,
      },
      source_info: {
        source: "PULL_FROM_URL",
        video_url: videoUrl,
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    return { success: false, error: publicPublishError(`TikTok API error: ${errText}`) };
  }

  const data = await response.json();
  return tikTokPublishResult(data);
}

/**
 * Dispatches a vertical reel to Instagram Graph API.
 */
export async function dispatchToInstagram(
  encryptedToken: string,
  videoUrl: string,
  caption: string
): Promise<PublishResult> {
  const token = readStoredToken(encryptedToken);
  if (!token) {
    return { success: false, error: "The Instagram token stored for this account cannot be decrypted." };
  }
  if (!process.env.INSTAGRAM_CLIENT_ID || token.startsWith("mock_")) {
    return { success: false, error: "Instagram publishing credentials are not configured." };
  }
  const blocked = mediaReady(videoUrl);
  if (blocked) return blocked;

  // 1. Create Media Container on Instagram Graph API
  const containerRes = await fetch("https://graph.facebook.com/v20.0/me/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      media_type: "REELS",
      video_url: videoUrl,
      caption,
      access_token: token,
    }),
  });

  if (!containerRes.ok) {
    return { success: false, error: publicPublishError(`IG Container error: ${await containerRes.text()}`) };
  }

  const { id: creationId } = await containerRes.json();
  if (typeof creationId !== "string" || !creationId) {
    return { success: false, error: "Instagram did not return a container id. The reel was not posted." };
  }

  let containerState: "ready" | "wait" | "failed" = "wait";
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const statusRes = await fetch(`https://graph.facebook.com/v20.0/${creationId}?fields=status_code`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const statusBody = await statusRes.json().catch(() => null);
    containerState = instagramContainerStatus(statusBody);
    if (containerState !== "wait") break;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (containerState === "wait") {
    return { success: false, error: "Instagram is still processing the video.", retryable: true };
  }
  if (containerState === "failed") {
    return { success: false, error: "Instagram could not process the video. The reel was not posted." };
  }

  // 2. Publish Media Container
  const publishRes = await fetch("https://graph.facebook.com/v20.0/me/media_publish", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      creation_id: creationId,
      access_token: token,
    }),
  });

  if (!publishRes.ok) {
    return { success: false, error: publicPublishError(`IG Publish error: ${await publishRes.text()}`) };
  }

  const publishData = await publishRes.json();
  return instagramPublishResult(publishData);
}

/**
 * Dispatches a vertical short to YouTube Data API v3.
 */
export async function dispatchToYouTube(
  encryptedToken: string,
  videoUrl: string,
  caption: string
): Promise<PublishResult> {
  const token = readStoredToken(encryptedToken);
  if (!token) {
    return { success: false, error: "The YouTube token stored for this account cannot be decrypted." };
  }
  if (!videoUrl || !caption) {
    return { success: false, error: "Missing videoUrl or caption for YouTube upload" };
  }
  if (!process.env.GOOGLE_CLIENT_ID || token.startsWith("mock_")) {
    return { success: false, error: "YouTube publishing credentials are not configured." };
  }

  return {
    success: false,
    error: "YouTube resumable upload is not available in this build. The post was not published.",
  };
}

/**
 * Unified platform dispatcher
 */
export async function dispatchPostToPlatform(
  platform: SocialPlatform,
  encryptedToken: string,
  videoUrl: string,
  caption: string
): Promise<PublishResult> {
  switch (platform) {
    case "tiktok":
      return dispatchToTikTok(encryptedToken, videoUrl, caption);
    case "instagram":
      return dispatchToInstagram(encryptedToken, videoUrl, caption);
    case "youtube":
      return dispatchToYouTube(encryptedToken, videoUrl, caption);
    default:
      return { success: false, error: `Unknown platform: ${platform}` };
  }
}

async function reservationState(organizationId: string, videoId: string): Promise<ReservationState> {
  const row = await prisma.usageReservation.findUnique({
    where: { organizationId_videoId: { organizationId, videoId } },
    select: { status: true },
  });
  if (row?.status === "reserved" || row?.status === "committed" || row?.status === "released") return row.status;
  return "none";
}

async function applySettlement(
  organizationId: string,
  videoId: string,
  postId: string,
  input: Parameters<typeof settlePublish>[0],
  error?: string,
) {
  const decision = settlePublish(input);
  await prisma.scheduledPost.update({
    where: { id: postId },
    data: {
      publishStatus: decision.publishStatus,
      platformPostId: decision.platformPostId,
      postUrl: decision.postUrl,
      errorLog: decision.publishStatus === "published" ? null : publicPublishError(error || "The post was not published."),
    },
  });
  if (decision.commit) await commitWeeklyUse(organizationId, videoId).catch(() => undefined);
  if (decision.release) await releaseWeeklyUse(organizationId, videoId).catch(() => undefined);
}

/**
 * Periodic background scheduler worker loop:
 * Queries pending posts due for publication, dispatches them, and updates DB status.
 */
export async function processScheduledPostsOnce(): Promise<{
  processedCount: number;
  successCount: number;
  failureCount: number;
}> {
  let processedCount = 0;
  let successCount = 0;
  let failureCount = 0;

  try {
    const duePosts = await prisma.scheduledPost.findMany({
      where: {
        publishStatus: "pending",
        scheduledFor: { lte: new Date() },
        OR: [{ requireApproval: false }, { approvalStatus: "approved" }],
      },
      include: {
        socialAccount: true,
        video: true,
      },
      take: 25,
    });

    for (const post of duePosts) {
      // 1. Horizontally safe atomic claim:
      // Guarantees zero duplicate postings across multiple concurrent worker containers.
      const claim = await prisma.scheduledPost.updateMany({
        where: {
          id: post.id,
          publishStatus: "pending",
        },
        data: {
          publishStatus: "processing",
        },
      });

      if (claim.count === 0) {
        // Another worker instance claimed this post in parallel; skip gracefully
        continue;
      }

      processedCount++;
      const platform = post.socialAccount.platform as SocialPlatform;

      if (!post.video.videoUrl || post.video.renderStatus !== "completed") {
        failureCount++;
        await applySettlement(post.video.organizationId, post.video.id, post.id, {
          accepted: false,
          reservation: await reservationState(post.video.organizationId, post.video.id),
        }, "Video is not rendered, so it was not published.");
        continue;
      }

      if (post.platformPostId) {
        await applySettlement(post.video.organizationId, post.video.id, post.id, {
          accepted: true,
          platformPostId: post.platformPostId,
          postUrl: post.postUrl,
          reservation: await reservationState(post.video.organizationId, post.video.id),
        });
        successCount++;
        continue;
      }

      let encryptedToken = post.socialAccount.encryptedAccessToken;
      const refreshDue = tokenNeedsRefresh(post.socialAccount.tokenExpiresAt, new Date());
      if (refreshDue && post.socialAccount.encryptedRefreshToken) {
        const refreshToken = readStoredToken(post.socialAccount.encryptedRefreshToken);
        const refreshed = refreshToken ? await refreshOAuthToken(platform, refreshToken) : null;
        if (!refreshed) {
          failureCount++;
          await prisma.scheduledPost.update({
            where: { id: post.id },
            data: { publishStatus: "failed", errorLog: "The connected account needs to be signed in again." },
          });
          await releaseWeeklyUse(post.video.organizationId, post.video.id).catch(() => undefined);
          continue;
        }
        encryptedToken = encryptToken(refreshed.accessToken);
        await prisma.socialAccount.update({
          where: { id: post.socialAccount.id },
          data: {
            encryptedAccessToken: encryptedToken,
            encryptedRefreshToken: refreshed.refreshToken ? encryptToken(refreshed.refreshToken) : post.socialAccount.encryptedRefreshToken,
            tokenExpiresAt: new Date(Date.now() + refreshed.expiresIn * 1000),
          },
        });
      }

      let result: PublishResult;
      try {
        result = await dispatchPostToPlatform(
          platform,
          encryptedToken,
          post.video.videoUrl,
          post.caption
        );
      } catch (dispatchError) {
        result = {
          success: false,
          error: dispatchError instanceof Error ? "Platform dispatch failed." : "Platform dispatch failed.",
        };
      }

      if (result.retryable && post.retryCount < 3) {
        await prisma.scheduledPost.update({
          where: { id: post.id },
          data: {
            publishStatus: "pending",
            errorLog: publicPublishError(result.error || "The platform is still processing the video."),
            retryCount: { increment: 1 },
          },
        });
        continue;
      }

      const decision = settlePublish({
        accepted: Boolean(result.success && result.platformPostId),
        platformPostId: result.platformPostId,
        postUrl: result.postUrl,
        reservation: await reservationState(post.video.organizationId, post.video.id),
      });
      if (decision.publishStatus === "published") successCount++;
      else failureCount++;
      await prisma.scheduledPost.update({
        where: { id: post.id },
        data: {
          publishStatus: decision.publishStatus,
          platformPostId: decision.platformPostId,
          postUrl: decision.postUrl,
          errorLog: decision.publishStatus === "published" ? null : publicPublishError(result.error || "The post was not published."),
          retryCount: decision.publishStatus === "published" ? post.retryCount : { increment: 1 },
        },
      });
      if (decision.commit) await commitWeeklyUse(post.video.organizationId, post.video.id).catch(() => undefined);
      if (decision.release) await releaseWeeklyUse(post.video.organizationId, post.video.id).catch(() => undefined);
    }
  } catch (err) {
    console.warn("Scheduler worker execution notice (dev or no db connection):", err);
  }

  return { processedCount, successCount, failureCount };
}
