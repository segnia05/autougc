import crypto from "node:crypto";

export type SocialPlatform = "tiktok" | "instagram" | "youtube";

export interface PlatformOAuthConfig {
  clientId: string;
  clientSecret: string;
  authUrl: string;
  tokenUrl: string;
  scopes: string[];
}

export const OAUTH_CONFIGS: Record<SocialPlatform, PlatformOAuthConfig> = {
  tiktok: {
    clientId: process.env.TIKTOK_CLIENT_KEY || "",
    clientSecret: process.env.TIKTOK_CLIENT_SECRET || "",
    authUrl: "https://www.tiktok.com/v2/auth/authorize/",
    tokenUrl: "https://open.tiktokapis.com/v2/oauth/token/",
    scopes: ["video.upload", "video.publish", "user.info.basic"],
  },
  instagram: {
    clientId: process.env.INSTAGRAM_CLIENT_ID || "",
    clientSecret: process.env.INSTAGRAM_CLIENT_SECRET || "",
    authUrl: "https://api.instagram.com/oauth/authorize",
    tokenUrl: "https://api.instagram.com/oauth/access_token",
    scopes: ["instagram_basic", "instagram_content_publish"],
  },
  youtube: {
    clientId: process.env.GOOGLE_CLIENT_ID || "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    scopes: ["https://www.googleapis.com/auth/youtube.upload"],
  },
};

export function safeReturnPath(value: unknown): string {
  if (typeof value !== "string") return "/studio";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) return "/studio";
  return value.slice(0, 300);
}

export function platformCredentialsConfigured(platform: SocialPlatform): boolean {
  const config = OAUTH_CONFIGS[platform];
  return Boolean(config.clientId && config.clientSecret);
}

/**
 * Generates a tamper-proof state string encoding the organization ID and timestamp.
 */
export function generateOAuthState(orgId: string, platform: SocialPlatform, returnTo = "/studio"): string {
  const payload = {
    orgId,
    platform,
    timestamp: Date.now(),
    nonce: crypto.randomBytes(8).toString("hex"),
    returnTo: safeReturnPath(returnTo),
  };
  const json = JSON.stringify(payload);
  const secret = process.env.AUTH_SECRET?.trim();
  if (!secret) {
    throw new Error("AUTH_SECRET is not configured.");
  }
  const signature = crypto.createHmac("sha256", secret).update(json).digest("hex");
  return Buffer.from(`${json}::${signature}`).toString("base64url");
}

/**
 * Validates and decodes the state string, checking the HMAC signature and expiration (10 min TTL).
 */
export function verifyOAuthState(stateString: string): { orgId: string; platform: SocialPlatform; returnTo: string } {
  try {
    const raw = Buffer.from(stateString, "base64url").toString("utf8");
    const [json, signature] = raw.split("::");
    if (!json || !signature) {
      throw new Error("Invalid state format");
    }

    const secret = process.env.AUTH_SECRET?.trim();
    if (!secret) {
      throw new Error("AUTH_SECRET is not configured.");
    }
    const expectedSignature = crypto.createHmac("sha256", secret).update(json).digest("hex");
    const actual = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);
    if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
      throw new Error("State signature verification failed");
    }

    const payload = JSON.parse(json);
    const ageMs = Date.now() - payload.timestamp;
    if (ageMs > 10 * 60 * 1000) {
      throw new Error("OAuth state has expired (10 min TTL)");
    }

    return { orgId: payload.orgId, platform: payload.platform, returnTo: safeReturnPath(payload.returnTo) };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "State validation failed";
    throw new Error(`Invalid OAuth state: ${message}`);
  }
}

/**
 * Builds the platform-specific authorization redirect URL.
 */
export function buildAuthRedirectUrl(
  platform: SocialPlatform,
  state: string,
  redirectUri: string
): string {
  const config = OAUTH_CONFIGS[platform];
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: config.scopes.join(","),
    state,
  });

  if (platform === "youtube") {
    params.set("access_type", "offline");
    params.set("prompt", "consent");
  }

  return `${config.authUrl}?${params.toString()}`;
}

export interface TokenExchangeResult {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  platformAccountId: string;
  accountHandle: string;
}

/**
 * Exchanges authorization code for access tokens, with encrypted storage helper.
 */
export async function exchangeCodeForTokens(
  platform: SocialPlatform,
  code: string,
  redirectUri: string
): Promise<TokenExchangeResult> {
  const config = OAUTH_CONFIGS[platform];
  if (!config.clientId || !config.clientSecret) {
    throw new Error(`${platform} OAuth credentials are not configured.`);
  }

  if (code.startsWith("mock_code_")) {
    throw new Error("Mock OAuth codes are not accepted.");
  }
  const response = await fetch(config.tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      code,
      grant_type: "authorization_code",
      redirect_uri: redirectUri,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Failed to exchange ${platform} OAuth code: ${errorBody}`);
  }

  const data = await response.json();
  const payload = data && typeof data === "object" && data.data && typeof data.data === "object" ? data.data : data;
  const accessToken = typeof payload.access_token === "string" ? payload.access_token : "";
  const platformAccountId = payload.open_id || payload.user_id;
  if (!accessToken || typeof platformAccountId !== "string" || !platformAccountId) {
    throw new Error(`${platform} did not return an account id.`);
  }
  const username = typeof payload.username === "string" ? payload.username : "";
  return {
    accessToken,
    refreshToken: typeof payload.refresh_token === "string" ? payload.refresh_token : undefined,
    expiresIn: typeof payload.expires_in === "number" ? payload.expires_in : 3600 * 24 * 30,
    platformAccountId,
    accountHandle: username ? (username.startsWith("@") ? username : `@${username}`) : platformAccountId,
  };
}

export async function refreshOAuthToken(
  platform: SocialPlatform,
  refreshToken: string,
): Promise<{ accessToken: string; refreshToken?: string; expiresIn: number } | null> {
  const config = OAUTH_CONFIGS[platform];
  if (!config.clientId || !config.clientSecret || !refreshToken) return null;
  const response = await fetch(config.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!response.ok) return null;
  const data = await response.json().catch(() => null);
  const payload = data && typeof data === "object" && "data" in data && data.data && typeof data.data === "object" ? data.data : data;
  if (!payload || typeof payload !== "object") return null;
  const accessToken = "access_token" in payload && typeof payload.access_token === "string" ? payload.access_token : "";
  if (!accessToken) return null;
  const nextRefresh = "refresh_token" in payload && typeof payload.refresh_token === "string" ? payload.refresh_token : undefined;
  const expiresIn = "expires_in" in payload && typeof payload.expires_in === "number" ? payload.expires_in : 3600;
  return { accessToken, refreshToken: nextRefresh, expiresIn };
}
