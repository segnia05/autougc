import { NextRequest, NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { prisma } from "@/db/client";
import { commercialProfile, weeklyRemaining } from "@/lib/billing/commercialLedger";

export async function GET(req: NextRequest) {
  try {
    const authCtx = await getAuthContext(req);
    if (!authCtx) {
      return NextResponse.json({ onboarded: false }, { status: 401 });
    }

    // Lookup organization and latest project
    const organization = await prisma.organization.findUnique({
      where: { id: authCtx.orgId },
      include: {
        subscription: true,
        projects: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            assets: {
              where: { assetType: "image" },
              take: 1,
            },
            campaigns: {
              take: 1,
            },
          },
        },
      },
    });

    const latestProject = organization?.projects[0];
    const profile = await commercialProfile(authCtx.orgId);
    const weekly = profile.allowance > 0 ? await weeklyRemaining(authCtx.orgId) : null;
    const credits = weekly ? weekly.remaining : organization?.subscription?.creditsRemaining ?? 0;
    const planTier = profile.monthlyActive ? "monthly" : profile.launch ? "lifetime" : organization?.subscription?.planTier ?? "free";
    const packs = await prisma.commercialEntitlement.findMany({
      where: { organizationId: authCtx.orgId, kind: "content_pack", status: "active" },
      select: { batch: { select: { title: true } } },
    });
    const packTitles = packs.map((pack) => pack.batch?.title).filter((title): title is string => Boolean(title));

    if (!latestProject) {
      return NextResponse.json({
        onboarded: false,
        userId: authCtx.userId,
        email: authCtx.email,
        fullName: authCtx.fullName,
        credits,
        planTier,
        weeklyAllowance: weekly?.allowance ?? 0,
        packTitles,
      });
    }

    const screenshotUrl = latestProject.screenshotUrl || latestProject.assets[0]?.url || "";

    return NextResponse.json({
      onboarded: true,
      brandName: latestProject.brandName,
      targetUrl: latestProject.targetUrl,
      targetAudience: latestProject.targetAudience || "",
      competitors: latestProject.competitors || [],
      whatItDoes: latestProject.whatItDoes || latestProject.summary || "",
      summary: latestProject.summary || "",
      founderName: authCtx.fullName?.split(" ")[0] || "",
      goal: latestProject.primaryGoal || "",
      screenshotUrl,
      credits,
      planTier,
      weeklyAllowance: weekly?.allowance ?? 0,
      packTitles,
      projectId: latestProject.id,
      campaignId: latestProject.campaigns[0]?.id,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { onboarded: false, error: err instanceof Error ? err.message : "Failed loading workspace" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const authCtx = await getAuthContext(req);
    if (!authCtx) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const orgId = authCtx.orgId;

    const body = await req.json();
    const {
      brandName,
      targetUrl,
      targetAudience,
      competitors,
      whatItDoes,
      goal,
      screenshotUrl,
    } = body;

    const project = await prisma.project.findFirst({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
    });

    if (!project) {
      return NextResponse.json({ success: false, error: "Project not found" }, { status: 404 });
    }

    const updated = await prisma.project.update({
      where: { id: project.id },
      data: {
        brandName: brandName || undefined,
        name: brandName || undefined,
        targetUrl: targetUrl || undefined,
        targetAudience: targetAudience || undefined,
        competitors: Array.isArray(competitors) ? competitors : undefined,
        whatItDoes: whatItDoes || undefined,
        primaryGoal: goal || undefined,
        screenshotUrl: screenshotUrl || undefined,
      },
    });

    return NextResponse.json({
      success: true,
      project: {
        id: updated.id,
        brandName: updated.brandName,
        targetUrl: updated.targetUrl,
        targetAudience: updated.targetAudience,
        competitors: updated.competitors,
        whatItDoes: updated.whatItDoes,
        goal: updated.primaryGoal,
        screenshotUrl: updated.screenshotUrl,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed updating workspace";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
