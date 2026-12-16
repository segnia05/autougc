import { NextRequest, NextResponse } from "next/server";
import {
  SocialPlatform,
  OAUTH_CONFIGS,
  generateOAuthState,
  buildAuthRedirectUrl,
  platformCredentialsConfigured,
  safeReturnPath,
} from "@/lib/social/oauth";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { checkRateLimit, createRateLimitResponse } from "@/lib/security/rateLimit";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ platform: string }> }
) {
  try {
    const { platform } = await context.params;
    const normalizedPlatform = platform.toLowerCase() as SocialPlatform;

    if (!OAUTH_CONFIGS[normalizedPlatform]) {
      return NextResponse.json(
        {
          error: `Unsupported platform: '${platform}'. Must be one of: tiktok, instagram, youtube.`,
        },
        { status: 400 }
      );
    }

    // Extract tenant context from authenticated user session
    const authContext = await getAuthContext(request);
    if (!authContext) {
      return NextResponse.json({ success: false, error: { code: "UNAUTHORIZED", message: "Authentication required." } }, { status: 401 });
    }
    const orgId = authContext.orgId;
    const connectLimit = checkRateLimit(`oauth:${orgId}`, { limit: 20, windowSeconds: 3600 });
    if (!connectLimit.success) return createRateLimitResponse(connectLimit);

    if (!orgId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const origin = request.nextUrl.origin;
    const returnTo = safeReturnPath(request.nextUrl.searchParams.get("return"));
    if (!platformCredentialsConfigured(normalizedPlatform)) {
      const unavailable = new URL(returnTo, origin);
      unavailable.searchParams.set("social", "unavailable");
      unavailable.searchParams.set("platform", normalizedPlatform);
      return NextResponse.redirect(unavailable);
    }

    const redirectUri = `${origin}/api/v1/social/callback/${normalizedPlatform}`;
    const state = generateOAuthState(orgId, normalizedPlatform, returnTo);
    const authUrl = buildAuthRedirectUrl(normalizedPlatform, state, redirectUri);

    // In dev or API testing, if query param ?json=true is requested, return JSON instead of 302 redirect
    if (request.nextUrl.searchParams.get("json") === "true") {
      return NextResponse.json({
        platform: normalizedPlatform,
        authUrl,
        state,
        redirectUri,
      });
    }

    return NextResponse.redirect(authUrl);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
