/**
 * TikTok Content Posting API Wrapper
 * 
 * Implements TikTok Content Posting API for direct video publishing.
 * Docs: https://developers.tiktok.com/doc/content-posting-api-get-started/
 * 
 * Key features:
 * - PULL_FROM_URL publishing (TikTok fetches from public HTTPS URL)
 * - Privacy level control (SELF_ONLY for unaudited apps)
 * - Error handling with user-friendly messages
 * - Status polling for async publish completion
 */

const TIKTOK_API_BASE = "https://open.tiktokapis.com";

export type TikTokPrivacyLevel = "SELF_ONLY" | "PUBLIC_TO_EVERYONE" | "MUTUAL_FOLLOW_FRIENDS" | "FOLLOWER_OF_CREATOR";

export interface TikTokPublishParams {
  accessToken: string;
  videoUrl: string;
  caption: string;
  privacyLevel?: TikTokPrivacyLevel;
  disableDuet?: boolean;
  disableComment?: boolean;
  disableStitch?: boolean;
  videoCoverTimestampMs?: number;
}

export interface TikTokPublishResult {
  success: boolean;
  publishId?: string;
  error?: {
    code: string;
    message: string;
    userMessage: string; // User-friendly error message
  };
}

export interface TikTokPublishStatus {
  status: "PUBLISH_COMPLETE" | "PROCESSING_UPLOAD" | "FAILED" | "UNKNOWN";
  shareUrl?: string;
  error?: {
    code: string;
    message: string;
  };
}

/**
 * Publish video to TikTok using PULL_FROM_URL method
 * TikTok fetches video from provided URL (must be public HTTPS, no redirects)
 */
export async function publishToTikTok(
  params: TikTokPublishParams
): Promise<TikTokPublishResult> {
  const {
    accessToken,
    videoUrl,
    caption,
    privacyLevel = getDefaultPrivacyLevel(),
    disableDuet = false,
    disableComment = false,
    disableStitch = false,
    videoCoverTimestampMs = 1000,
  } = params;

  // Validate inputs
  if (!accessToken || typeof accessToken !== "string") {
    return {
      success: false,
      error: {
        code: "INVALID_TOKEN",
        message: "Access token is required",
        userMessage: "TikTok authentication error. Please reconnect your account.",
      },
    };
  }

  if (!videoUrl || !videoUrl.startsWith("https://")) {
    return {
      success: false,
      error: {
        code: "INVALID_VIDEO_URL",
        message: "Video URL must be public HTTPS",
        userMessage: "Video must be publicly accessible via HTTPS.",
      },
    };
  }

  if (!caption || caption.length === 0) {
    return {
      success: false,
      error: {
        code: "INVALID_CAPTION",
        message: "Caption cannot be empty",
        userMessage: "Please add a caption for your TikTok post.",
      },
    };
  }

  if (caption.length > 2200) {
    return {
      success: false,
      error: {
        code: "CAPTION_TOO_LONG",
        message: "Caption exceeds 2200 characters",
        userMessage: "Caption must be 2200 characters or less.",
      },
    };
  }

  const requestBody = {
    post_info: {
      title: caption,
      privacy_level: privacyLevel,
      disable_duet: disableDuet,
      disable_comment: disableComment,
      disable_stitch: disableStitch,
      video_cover_timestamp_ms: videoCoverTimestampMs,
    },
    source_info: {
      source: "PULL_FROM_URL",
      video_url: videoUrl,
    },
  };

  try {
    const response = await fetch(`${TIKTOK_API_BASE}/v2/post/publish/video/init/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
      },
      body: JSON.stringify(requestBody),
    });

    const responseText = await response.text();
    let data: any;

    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error("[TikTok API] Failed to parse response:", responseText);
      return {
        success: false,
        error: {
          code: "PARSE_ERROR",
          message: `TikTok returned invalid JSON: ${responseText.substring(0, 200)}`,
          userMessage: "TikTok API error. Please try again later.",
        },
      };
    }

    // TikTok API returns error in response body even for 200 status
    if (data.error && data.error.code !== "ok") {
      const errorCode = data.error.code;
      const errorMessage = data.error.message || "Unknown TikTok error";
      
      console.error("[TikTok API] Error:", errorCode, errorMessage);
      
      return {
        success: false,
        error: {
          code: errorCode,
          message: errorMessage,
          userMessage: mapTikTokErrorToUserMessage(errorCode, errorMessage),
        },
      };
    }

    // Success: Extract publish_id
    const publishId = data.data?.publish_id;
    
    if (!publishId || typeof publishId !== "string") {
      console.error("[TikTok API] No publish_id in response:", JSON.stringify(data));
      return {
        success: false,
        error: {
          code: "NO_PUBLISH_ID",
          message: "TikTok did not return a publish ID",
          userMessage: "TikTok API error. Please try again.",
        },
      };
    }

    console.log("[TikTok API] Publish initiated:", publishId);
    
    return {
      success: true,
      publishId,
    };
  } catch (error: any) {
    console.error("[TikTok API] Network error:", error);
    
    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: error.message || "Network request failed",
        userMessage: "Could not reach TikTok. Please check your connection and try again.",
      },
    };
  }
}

/**
 * Check status of a TikTok publish operation
 * Used to poll for completion and get final post URL
 */
export async function getTikTokPublishStatus(
  accessToken: string,
  publishId: string
): Promise<TikTokPublishStatus> {
  if (!accessToken || !publishId) {
    return {
      status: "FAILED",
      error: {
        code: "INVALID_PARAMS",
        message: "Access token and publish ID are required",
      },
    };
  }

  try {
    const url = new URL(`${TIKTOK_API_BASE}/v2/post/publish/status/fetch/`);
    url.searchParams.set("publish_id", publishId);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
      },
    });

    const data = await response.json();

    if (data.error && data.error.code !== "ok") {
      return {
        status: "FAILED",
        error: {
          code: data.error.code,
          message: data.error.message,
        },
      };
    }

    const statusData = data.data;
    const status = statusData?.status || "UNKNOWN";
    const shareUrl = statusData?.publiclyShareable ? statusData.share_url : undefined;

    return {
      status: status as TikTokPublishStatus["status"],
      shareUrl,
    };
  } catch (error: any) {
    console.error("[TikTok API] Status check error:", error);
    return {
      status: "UNKNOWN",
      error: {
        code: "NETWORK_ERROR",
        message: error.message,
      },
    };
  }
}

/**
 * Map TikTok API error codes to user-friendly messages
 */
function mapTikTokErrorToUserMessage(code: string, originalMessage: string): string {
  const errorMap: Record<string, string> = {
    invalid_video_url: "The video URL is not accessible to TikTok. Please ensure the video is publicly available.",
    invalid_video_format: "The video format is not supported. Please use MP4 with H.264 codec.",
    rate_limit_exceeded: "You've made too many requests. Please try again later.",
    scope_not_authorized: "Missing permissions. Please reconnect your TikTok account.",
    invalid_access_token: "Your TikTok session has expired. Please reconnect your account.",
    access_token_invalid: "Your TikTok session has expired. Please reconnect your account.",
    video_too_large: "The video file is too large. Maximum size is 100MB.",
    video_too_long: "The video is too long. Maximum duration is 60 seconds (or 10 minutes for some accounts).",
    video_too_short: "The video is too short. Minimum duration is 3 seconds.",
    invalid_aspect_ratio: "The video aspect ratio is not supported. Use 9:16 for best results.",
    duplicate_video: "This video has already been posted to TikTok.",
    spam_risk_too_high: "This post was flagged as potential spam. Please try different content.",
    inappropriate_content: "This video violates TikTok's community guidelines.",
  };

  return errorMap[code] || `TikTok error: ${originalMessage}`;
}

/**
 * Get default privacy level from environment or fallback to SELF_ONLY
 */
function getDefaultPrivacyLevel(): TikTokPrivacyLevel {
  const envLevel = process.env.TIKTOK_PRIVACY_LEVEL?.toUpperCase();
  
  if (envLevel === "PUBLIC_TO_EVERYONE" || envLevel === "SELF_ONLY" || 
      envLevel === "MUTUAL_FOLLOW_FRIENDS" || envLevel === "FOLLOWER_OF_CREATOR") {
    return envLevel as TikTokPrivacyLevel;
  }
  
  // Default to SELF_ONLY for unaudited apps
  return "SELF_ONLY";
}

/**
 * Validate video URL meets TikTok requirements
 */
export function isValidTikTokVideoUrl(url: string): boolean {
  if (!url || typeof url !== "string") {
    return false;
  }

  // Must be HTTPS
  if (!url.startsWith("https://")) {
    return false;
  }

  // Must be direct video URL (not a redirect)
  // This is a heuristic - actual validation happens server-side
  const isDirectVideo = url.endsWith(".mp4") || url.includes("/exports/") || url.includes("/videos/");
  
  return isDirectVideo;
}
