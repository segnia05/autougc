import { NextRequest, NextResponse } from "next/server";
import {
  SocialPlatform,
  OAUTH_CONFIGS,
  verifyOAuthState,
  exchangeCodeForTokens,
} from "@/lib/social/oauth";
import { encryptToken } from "@/lib/social/crypto";
import { getInstagramBusinessAccountId } from "@/lib/social/instagram";
import { CacheInvalidation } from "@/lib/cache/redis";
import { prisma } from "@/db/client";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ platform: string }> }
) {
  try {
    const { platform } = await context.params;
    const normalizedPlatform = platform.toLowerCase() as SocialPlatform;

    if (!OAUTH_CONFIGS[normalizedPlatform]) {
      return NextResponse.json(
        { error: `Unsupported platform: '${platform}'` },
        { status: 400 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const oauthError = searchParams.get("error");

    if (oauthError) {
      return NextResponse.redirect(
        new URL(`/studio?error=oauth_denied&details=${encodeURIComponent(oauthError)}`, request.nextUrl.origin)
      );
    }

    if (!code || !state) {
      return NextResponse.json(
        { error: "Missing required 'code' or 'state' parameters in OAuth callback" },
        { status: 400 }
      );
    }

    // 1. Verify tamper-proof state HMAC and extract orgId
    const { orgId, returnTo } = verifyOAuthState(state);

    // 2. Exchange authorization code for tokens
    const origin = request.nextUrl.origin;
    const redirectUri = `${origin}/api/v1/social/callback/${normalizedPlatform}`;
    const tokenResult = await exchangeCodeForTokens(normalizedPlatform, code, redirectUri);

    // 2b. Instagram: Fetch Business Account ID
    if (normalizedPlatform === "instagram") {
      const igResult = await getInstagramBusinessAccountId(
        tokenResult.accessToken,
        tokenResult.platformAccountId // Facebook User ID
      );

      if (!igResult.success) {
        const failed = new URL(returnTo, origin);
        failed.searchParams.set("social", "no_business_account");
        failed.searchParams.set("platform", normalizedPlatform);
        failed.searchParams.set("error", igResult.error || "No Instagram Business Account found");
        return NextResponse.redirect(failed);
      }

      // Replace Facebook User ID with Instagram Business Account ID
      tokenResult.platformAccountId = igResult.igUserId!;
      if (igResult.username) {
        tokenResult.accountHandle = igResult.username;
      }
    }

    // 3. Encrypt sensitive tokens using AES-256-GCM
    const encryptedAccessToken = encryptToken(tokenResult.accessToken);
    const encryptedRefreshToken = tokenResult.refreshToken
      ? encryptToken(tokenResult.refreshToken)
      : null;

    const expiresAt = new Date(Date.now() + tokenResult.expiresIn * 1000);

    // 4. Save or update account in database if available
    try {
      const existing = await prisma.socialAccount.findUnique({
        where: {
          organizationId_platform_platformUserId: {
            organizationId: orgId,
            platform: normalizedPlatform,
            platformUserId: tokenResult.platformAccountId,
          },
        },
      });
      if (!existing) {
        const subscription = await prisma.subscription.findUnique({ where: { organizationId: orgId } });
        const limits: Record<string, number> = { free: 1, starter: 1, growth: 5, scale: 15 };
        const maxAllowed = limits[subscription?.planTier || "free"] ?? 1;
        const currentCount = await prisma.socialAccount.count({
          where: { organizationId: orgId, isActive: true },
        });
        if (currentCount >= maxAllowed) {
          const limited = new URL(returnTo, request.nextUrl.origin);
          limited.searchParams.set("social", "limit");
          limited.searchParams.set("platform", normalizedPlatform);
          return NextResponse.redirect(limited);
        }
      }

      await prisma.socialAccount.upsert({
        where: {
          organizationId_platform_platformUserId: {
            organizationId: orgId,
            platform: normalizedPlatform,
            platformUserId: tokenResult.platformAccountId,
          },
        },
        create: {
          organizationId: orgId,
          platform: normalizedPlatform,
          platformUserId: tokenResult.platformAccountId,
          accountHandle: tokenResult.accountHandle,
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          isActive: true,
        },
        update: {
          accountHandle: tokenResult.accountHandle,
          encryptedAccessToken,
          encryptedRefreshToken,
          tokenExpiresAt: expiresAt,
          isActive: true,
        },
      });
      
      // Invalidate social accounts cache
      await CacheInvalidation.onSocialAccountChange(orgId);
    } catch (dbErr) {
      console.error("Social account could not be saved", dbErr);
      const failed = new URL(returnTo, request.nextUrl.origin);
      failed.searchParams.set("social", "not_saved");
      failed.searchParams.set("platform", normalizedPlatform);
      return NextResponse.redirect(failed);
    }

    // 5. If JSON requested (e.g. for API testing), return 200 JSON
    if (searchParams.get("json") === "true") {
      return NextResponse.json({
        success: true,
        platform: normalizedPlatform,
        accountHandle: tokenResult.accountHandle,
        platformAccountId: tokenResult.platformAccountId,
        tokenEncrypted: true,
      });
    }

    // Otherwise redirect to studio with success banner
    const destination = new URL(returnTo, request.nextUrl.origin);
    destination.searchParams.set("connected", "true");
    destination.searchParams.set("platform", normalizedPlatform);
    destination.searchParams.set("handle", tokenResult.accountHandle);
    return NextResponse.redirect(destination);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "OAuth callback error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
