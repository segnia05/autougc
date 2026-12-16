/**
 * Instagram Graph API Wrapper
 * 
 * Implements Instagram Content Publishing API for Reels.
 * Docs: https://developers.facebook.com/docs/instagram-api/guides/content-publishing/
 * 
 * Key features:
 * - 2-step publish flow (create container → publish)
 * - Reels support (9:16 aspect ratio)
 * - Permalink retrieval for final post URL
 * - Error handling with user-friendly messages
 */

const INSTAGRAM_API_BASE = "https://graph.instagram.com";
const INSTAGRAM_API_VERSION = "v18.0";

export interface InstagramPublishParams {
  accessToken: string;
  igUserId: string; // Instagram Business Account ID
  videoUrl: string;
  caption: string;
  coverUrl?: string; // Optional thumbnail
  shareToFeed?: boolean; // Share Reel to main feed
}

export interface InstagramPublishResult {
  success: boolean;
  mediaId?: string; // Published media ID
  permalink?: string; // https://www.instagram.com/p/ABC123/
  error?: {
    code: string;
    message: string;
    userMessage: string;
  };
}

export interface InstagramContainerStatus {
  status: "EXPIRED" | "ERROR" | "FINISHED" | "IN_PROGRESS" | "PUBLISHED";
  errorMessage?: string;
}

/**
 * Publish video to Instagram using 2-step container flow
 * Step 1: Create media container
 * Step 2: Publish container
 */
export async function publishToInstagram(
  params: InstagramPublishParams
): Promise<InstagramPublishResult> {
  const {
    accessToken,
    igUserId,
    videoUrl,
    caption,
    coverUrl,
    shareToFeed = true,
  } = params;

  // Validate inputs
  if (!accessToken || typeof accessToken !== "string") {
    return {
      success: false,
      error: {
        code: "INVALID_TOKEN",
        message: "Access token is required",
        userMessage: "Instagram authentication error. Please reconnect your account.",
      },
    };
  }

  if (!igUserId || typeof igUserId !== "string") {
    return {
      success: false,
      error: {
        code: "INVALID_IG_USER_ID",
        message: "Instagram Business Account ID is required",
        userMessage: "Instagram account not properly configured. Please reconnect.",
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
        userMessage: "Please add a caption for your Instagram post.",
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

  try {
    // ========================================================================
    // Step 1: Create Media Container
    // ========================================================================
    const containerResult = await createMediaContainer({
      accessToken,
      igUserId,
      videoUrl,
      caption,
      coverUrl,
      shareToFeed,
    });

    if (!containerResult.success) {
      return containerResult;
    }

    const containerId = containerResult.containerId!;

    // ========================================================================
    // Step 2: Publish Container
    // ========================================================================
    const publishResult = await publishMediaContainer({
      accessToken,
      igUserId,
      containerId,
    });

    if (!publishResult.success) {
      return publishResult;
    }

    const mediaId = publishResult.mediaId!;

    // ========================================================================
    // Step 3: Get Permalink (optional but recommended)
    // ========================================================================
    const permalink = await getMediaPermalink(accessToken, mediaId);

    console.log("[Instagram API] Published successfully:", mediaId, permalink);

    return {
      success: true,
      mediaId,
      permalink,
    };
  } catch (error: any) {
    console.error("[Instagram API] Unexpected error:", error);

    return {
      success: false,
      error: {
        code: "UNEXPECTED_ERROR",
        message: error.message || "Unexpected error during Instagram publish",
        userMessage: "An unexpected error occurred. Please try again.",
      },
    };
  }
}

/**
 * Step 1: Create media container
 */
async function createMediaContainer(params: {
  accessToken: string;
  igUserId: string;
  videoUrl: string;
  caption: string;
  coverUrl?: string;
  shareToFeed: boolean;
}): Promise<InstagramPublishResult & { containerId?: string }> {
  const { accessToken, igUserId, videoUrl, caption, coverUrl, shareToFeed } = params;

  const url = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${igUserId}/media`;
  
  const body: any = {
    video_url: videoUrl,
    caption: caption,
    media_type: "REELS",
    share_to_feed: shareToFeed,
  };

  if (coverUrl) {
    body.cover_url = coverUrl;
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    // Instagram returns error in response body
    if (data.error) {
      const errorCode = data.error.code;
      const errorMessage = data.error.message || "Unknown Instagram error";
      const errorType = data.error.type || "";

      console.error("[Instagram API] Container creation error:", errorCode, errorMessage);

      return {
        success: false,
        error: {
          code: errorCode || errorType,
          message: errorMessage,
          userMessage: mapInstagramErrorToUserMessage(errorCode, errorType, errorMessage),
        },
      };
    }

    const containerId = data.id;

    if (!containerId || typeof containerId !== "string") {
      console.error("[Instagram API] No container ID in response:", JSON.stringify(data));
      return {
        success: false,
        error: {
          code: "NO_CONTAINER_ID",
          message: "Instagram did not return a container ID",
          userMessage: "Instagram API error. Please try again.",
        },
      };
    }

    console.log("[Instagram API] Container created:", containerId);

    return {
      success: true,
      containerId,
    };
  } catch (error: any) {
    console.error("[Instagram API] Container creation network error:", error);

    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: error.message || "Network request failed",
        userMessage: "Could not reach Instagram. Please check your connection and try again.",
      },
    };
  }
}

/**
 * Step 2: Publish media container
 */
async function publishMediaContainer(params: {
  accessToken: string;
  igUserId: string;
  containerId: string;
}): Promise<InstagramPublishResult & { mediaId?: string }> {
  const { accessToken, igUserId, containerId } = params;

  const url = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${igUserId}/media_publish`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        creation_id: containerId,
      }),
    });

    const data = await response.json();

    if (data.error) {
      const errorCode = data.error.code;
      const errorMessage = data.error.message || "Unknown Instagram error";
      const errorType = data.error.type || "";

      console.error("[Instagram API] Publish error:", errorCode, errorMessage);

      return {
        success: false,
        error: {
          code: errorCode || errorType,
          message: errorMessage,
          userMessage: mapInstagramErrorToUserMessage(errorCode, errorType, errorMessage),
        },
      };
    }

    const mediaId = data.id;

    if (!mediaId || typeof mediaId !== "string") {
      console.error("[Instagram API] No media ID in response:", JSON.stringify(data));
      return {
        success: false,
        error: {
          code: "NO_MEDIA_ID",
          message: "Instagram did not return a media ID",
          userMessage: "Instagram API error. Please try again.",
        },
      };
    }

    console.log("[Instagram API] Media published:", mediaId);

    return {
      success: true,
      mediaId,
    };
  } catch (error: any) {
    console.error("[Instagram API] Publish network error:", error);

    return {
      success: false,
      error: {
        code: "NETWORK_ERROR",
        message: error.message || "Network request failed",
        userMessage: "Could not reach Instagram. Please check your connection and try again.",
      },
    };
  }
}

/**
 * Get media permalink (post URL)
 */
async function getMediaPermalink(
  accessToken: string,
  mediaId: string
): Promise<string | undefined> {
  const url = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${mediaId}?fields=permalink&access_token=${accessToken}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.permalink && typeof data.permalink === "string") {
      return data.permalink;
    }

    console.warn("[Instagram API] No permalink in response:", JSON.stringify(data));
    return undefined;
  } catch (error) {
    console.error("[Instagram API] Failed to fetch permalink:", error);
    return undefined;
  }
}

/**
 * Check status of a media container (for debugging/monitoring)
 */
export async function getInstagramContainerStatus(
  accessToken: string,
  containerId: string
): Promise<InstagramContainerStatus | null> {
  const url = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${containerId}?fields=status_code,status&access_token=${accessToken}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (data.error) {
      return null;
    }

    return {
      status: data.status_code || data.status || "UNKNOWN",
      errorMessage: data.error_message,
    };
  } catch (error) {
    console.error("[Instagram API] Status check error:", error);
    return null;
  }
}

/**
 * Map Instagram API errors to user-friendly messages
 */
function mapInstagramErrorToUserMessage(
  code: string,
  type: string,
  originalMessage: string
): string {
  const errorKey = code || type || "";

  const errorMap: Record<string, string> = {
    // OAuth / Authentication
    OAuthException: "Your Instagram session has expired. Please reconnect your account.",
    InvalidAccessToken: "Your Instagram session has expired. Please reconnect your account.",
    
    // Video Format Errors
    VideoAspectRatioNotSupported: "Video aspect ratio must be 9:16 for Instagram Reels.",
    VideoDurationTooLong: "Video is too long. Maximum duration is 90 seconds for Reels.",
    VideoDurationTooShort: "Video is too short. Minimum duration is 3 seconds.",
    VideoTooLarge: "Video file is too large. Maximum size is 100MB.",
    VideoFormatNotSupported: "Video format not supported. Use MP4 with H.264 codec.",
    
    // Media Container Errors
    InvalidMediaId: "Media container creation failed. Please try again.",
    MediaPostedBefore: "This video has already been posted to Instagram.",
    ContainerExpired: "Media container expired. Please try publishing again.",
    
    // Rate Limiting
    RateLimitExceeded: "You've made too many requests. Please try again in a few minutes.",
    ApplicationLimitReached: "Instagram API rate limit reached. Please try again later.",
    
    // Account Issues
    InvalidIGUser: "Instagram account not found or not a Business Account.",
    AccountNotActive: "Your Instagram Business Account is not active.",
    
    // Content Policy
    ContentPolicyViolation: "This video violates Instagram's community guidelines.",
    SpamRiskTooHigh: "This post was flagged as potential spam. Please try different content.",
    
    // General
    InvalidRequest: "Invalid request. Please check your video and try again.",
    InternalError: "Instagram encountered an error. Please try again.",
  };

  const userMessage = errorMap[errorKey];
  
  if (userMessage) {
    return userMessage;
  }

  // Fallback to original message
  return `Instagram error: ${originalMessage}`;
}

/**
 * Validate video URL meets Instagram requirements
 */
export function isValidInstagramVideoUrl(url: string): boolean {
  if (!url || typeof url !== "string") {
    return false;
  }

  // Must be HTTPS
  if (!url.startsWith("https://")) {
    return false;
  }

  // Must be direct video URL
  const isDirectVideo = url.endsWith(".mp4") || url.includes("/exports/") || url.includes("/videos/");
  
  return isDirectVideo;
}

/**
 * Get Instagram Business Account ID from Facebook Page
 * Called during OAuth callback
 */
export async function getInstagramBusinessAccountId(
  accessToken: string,
  facebookUserId: string
): Promise<{ success: boolean; igUserId?: string; username?: string; error?: string }> {
  try {
    // Step 1: Get user's Facebook Pages
    const pagesUrl = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${facebookUserId}/accounts?access_token=${accessToken}`;
    const pagesResponse = await fetch(pagesUrl);
    const pagesData = await pagesResponse.json();

    if (pagesData.error) {
      return {
        success: false,
        error: "Could not fetch Facebook Pages. Make sure you have a Facebook Page linked to your Instagram Business Account.",
      };
    }

    // Step 2: Find page with Instagram Business Account
    for (const page of pagesData.data || []) {
      const pageId = page.id;
      const pageAccessToken = page.access_token;

      // Get Instagram Business Account from this page
      const igUrl = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${pageId}?fields=instagram_business_account&access_token=${pageAccessToken}`;
      const igResponse = await fetch(igUrl);
      const igData = await igResponse.json();

      if (igData.instagram_business_account) {
        const igUserId = igData.instagram_business_account.id;

        // Get Instagram username
        const usernameUrl = `${INSTAGRAM_API_BASE}/${INSTAGRAM_API_VERSION}/${igUserId}?fields=username&access_token=${accessToken}`;
        const usernameResponse = await fetch(usernameUrl);
        const usernameData = await usernameResponse.json();
        const username = usernameData.username;

        return {
          success: true,
          igUserId,
          username: username ? (username.startsWith("@") ? username : `@${username}`) : undefined,
        };
      }
    }

    // No Instagram Business Account found
    return {
      success: false,
      error: "No Instagram Business Account found. Please convert your Instagram account to a Business Account and link it to a Facebook Page.",
    };
  } catch (error: any) {
    console.error("[Instagram API] Failed to get Business Account ID:", error);
    return {
      success: false,
      error: "Failed to fetch Instagram account information.",
    };
  }
}
