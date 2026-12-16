import { NextRequest, NextResponse } from "next/server";
import { isTenantContext, requireTenant } from "@/lib/auth/requireTenant";
import { prisma } from "@/db/client";

export async function POST(req: NextRequest) {
  try {
    const authCtx = await requireTenant(req);
    if (!isTenantContext(authCtx)) {
      return authCtx;
    }
    const body = await req.json();

    const {
      url,
      founderName,
      referralSource,
      brandName,
      audience,
      usp,
      goal,
      screenshotUrl,
      whatItDoes,
      competitors,
      category,
    } = body;

    if (!brandName || !url) {
      return NextResponse.json(
        { error: "brandName and url are required" },
        { status: 400 }
      );
    }

    const userId = authCtx.userId;
    const orgId = authCtx.orgId;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { fullName: founderName || undefined },
    });

    const organization = await prisma.organization.update({
      where: { id: orgId },
      data: {
        name: `${brandName} Workspace`,
        billingEmail: authCtx.email,
      },
      include: { subscription: true },
    });

    // Create or update Project
    const project = await prisma.project.create({
      data: {
        organizationId: organization.id,
        createdByUserId: user.id,
        name: brandName,
        brandName: brandName,
        targetUrl: url,
        summary: usp || "Autonomous AI UGC Ads",
        targetAudience: audience || null,
        competitors: Array.isArray(competitors) ? competitors : [],
        whatItDoes: whatItDoes || usp || null,
        primaryGoal: goal || null,
        screenshotUrl: screenshotUrl || null,
        assets: screenshotUrl
          ? {
              create: {
                assetType: "image",
                url: screenshotUrl,
                contentText: `${brandName} Software UI Proof`,
                metadata: { type: "viewport_screenshot", source: "onboarding" },
              },
            }
          : undefined,
        campaigns: {
          create: {
            organizationId: organization.id,
            name: "Starter campaign",
            totalVideos: 30,
            cadence: "mon_wed_fri_sun",
            status: "active",
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        },
      },
      include: {
        campaigns: true,
      },
    });

    // Build success response with onboarding cookie
    const response = NextResponse.json({
      success: true,
      brandName,
      founderName: founderName || "Founder",
      goal: goal || `Sell more ${brandName} plans to people who want ${usp}`,
      screenshotUrl: screenshotUrl || "",
      targetAudience: audience || "",
      competitors: Array.isArray(competitors) ? competitors : [],
      whatItDoes: whatItDoes || usp || "",
      credits: organization.subscription?.creditsRemaining ?? 0,
      planTier: organization.subscription?.planTier ?? "free",
      projectId: project.id,
      campaignId: project.campaigns[0]?.id,
    });

    // Set permanent onboarding cookie so middleware permits dashboard entry
    response.cookies.set("autougc_onboarded", "true", {
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    return response;
  } catch (error: unknown) {
    console.error("Failed saving onboarding completion", error);
    return NextResponse.json(
      { success: false, error: { code: "ONBOARDING_FAILED", message: "The workspace could not be saved." } },
      { status: 500 }
    );
  }
}
