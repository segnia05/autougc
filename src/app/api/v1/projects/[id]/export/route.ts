import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/db/client";
import { hasRole, isTenantContext, requireTenant, forbiddenResponse } from "@/lib/auth/requireTenant";
import { deductCredit, releaseRenderCredit } from "@/lib/billing/credits";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { UsageLedgerService } from "@/lib/services/UsageLedgerService";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { projectDocumentSchema } from "@/lib/library/projectDocument";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { libraryObjectExists, libraryStorageStatus } from "@/lib/storage/libraryObjects";
import { reactionFrameCount } from "@/remotion/compositions/ReactionComposition";
import { kickRenderQueue, type ReactionRenderPayload } from "@/lib/video/renderQueue";
import { checkRateLimit, createRateLimitResponse } from "@/lib/security/rateLimit";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authContext = await requireTenant(request);
  if (!isTenantContext(authContext)) return authContext;
  if (!hasRole(authContext, "editor")) return forbiddenResponse("Editors can export projects.");
  const exportLimit = checkRateLimit(`export:${authContext.orgId}`, { limit: 10, windowSeconds: 3600 });
  if (!exportLimit.success) return createRateLimitResponse(exportLimit);

  const { id } = await context.params;
  const project = await prisma.videoProject.findFirst({
    where: { id, organizationId: authContext.orgId },
  });
  if (!project || project.type !== "reaction" || !project.sourceAssetId) {
    return NextResponse.json({ error: "Reaction project not found." }, { status: 404 });
  }

  const document = projectDocumentSchema.safeParse(project.document);
  if (!document.success) {
    return NextResponse.json({ error: "The saved project is not valid." }, { status: 400 });
  }
  const frames = reactionFrameCount(project.durationMs);
  if (!frames) {
    return NextResponse.json({ error: "Export supports clips up to 60 seconds." }, { status: 400 });
  }

  const asset = await prisma.reactionAsset.findUnique({
    where: { id: project.sourceAssetId },
    include: { license: true },
  });
  if (
    !asset?.license?.derivativeUse ||
    !asset.originalKey ||
    libraryObjectKind(asset.originalKey) !== "original" ||
    !isPubliclyListable({
      status: asset.status,
      commercialUse: asset.license.commercialUse,
      expiresAt: asset.license.expiresAt,
      now: new Date(),
    })
  ) {
    return NextResponse.json({ error: "This clip cannot be exported." }, { status: 404 });
  }

  // Check entitlement for the source asset
  const assetAccess = await EntitlementService.checkAssetAccess(
    authContext.orgId,
    asset.id
  );
  if (!assetAccess.canAccess) {
    return NextResponse.json(
      { 
        error: assetAccess.reason || "This clip is not included in your plan.",
        assetId: asset.id,
        reason: assetAccess.reason
      },
      { status: 403 }
    );
  }

  const storage = libraryStorageStatus();
  if (!storage.configured) {
    return NextResponse.json({ error: "Object storage is not configured." }, { status: 503 });
  }
  const exists = await libraryObjectExists(asset.originalKey);
  if (!exists) {
    return NextResponse.json({ error: "The original clip is not in storage yet." }, { status: 409 });
  }

  const active = await prisma.renderJob.findFirst({
    where: {
      organizationId: authContext.orgId,
      status: { in: ["queued", "rendering"] },
      payload: { path: ["projectId"], equals: project.id },
    },
  });
  if (active) {
    return NextResponse.json(
      { status: active.status, jobId: active.id, videoId: active.videoId, narration: "none" },
      { status: 202 },
    );
  }

  // Check weekly allowance and reserve slot
  const videoId = crypto.randomUUID();
  const admin = isPlatformAdmin(authContext.userId);
  const entitlement = await EntitlementService.getEntitlementCheck(authContext.orgId);
  
  if (!entitlement.hasLibraryAccess) {
    return NextResponse.json(
      { error: "Library access required to export. Upgrade to Lifetime ($149.99) or Monthly ($50/month)." },
      { status: 403 }
    );
  }

  const usesWeekly = !admin && entitlement.weeklyAllowance.limit > 0;
  let creditsRemaining: number | null = null;

  if (!admin && !usesWeekly) {
    // Legacy credit system for users without subscription
    const charged = await deductCredit(authContext.orgId, videoId, 1, authContext.userId);
    if (!charged.success) {
      return NextResponse.json(
        { error: "There are no export credits left.", creditsRemaining: charged.creditsRemaining },
        { status: 402 },
      );
    }
    creditsRemaining = charged.creditsRemaining;
  }

  const text = document.data.elements.map((element) => element.content).filter(Boolean);
  const payload: ReactionRenderPayload = {
    kind: "reaction",
    videoId,
    orgId: authContext.orgId,
    userId: authContext.userId,
    planTier: authContext.planTier,
    projectId: project.id,
    originalKey: asset.originalKey,
    width: project.width,
    height: project.height,
    durationMs: project.durationMs,
    elements: document.data.elements,
    captions: document.data.captions ?? [],
  };

  try {
    const campaign = await prisma.project.create({
      data: {
        organizationId: authContext.orgId,
        createdByUserId: authContext.userId,
        name: project.title,
        targetUrl: `https://autougc.ai/library/${asset.id}`,
        brandName: project.title,
        summary: "Silent reaction export. No spoken audio.",
      },
    });
    const script = await prisma.script.create({
      data: {
        projectId: campaign.id,
        angleType: "problem_agitation",
        hookText: text[0] || project.title,
        bodyText: text.join(" ") || "Silent reaction clip.",
        ctaText: "No narration",
        fullScriptText: "Silent reaction export. No spoken audio.",
        captionCopy: project.title,
        hashtags: [],
      },
    });
    await prisma.video.create({
      data: {
        id: videoId,
        projectId: campaign.id,
        organizationId: authContext.orgId,
        scriptId: script.id,
        voiceId: "silent",
        archetype: "reaction_clip",
        aspectRatio: project.aspectRatio,
        durationSeconds: Number((frames / 30).toFixed(2)),
        hasWatermark: authContext.planTier === "free",
        audioUrl: null,
        renderStatus: "queued",
        renderJobId: videoId,
      },
    });
    await prisma.renderJob.create({
      data: {
        id: videoId,
        organizationId: authContext.orgId,
        videoId,
        status: "queued",
        payload: payload as unknown as Prisma.InputJsonValue,
      },
    });
    if (usesWeekly) {
      const reservation = await UsageLedgerService.reserveAllowance(
        authContext.orgId,
        videoId,
        "export_reaction_video",
        "UTC" // Approved timezone decision from Phase 1
      );
      
      if (!reservation.success) {
        await prisma.renderJob.update({ 
          where: { id: videoId }, 
          data: { 
            status: "failed", 
            errorMessage: reservation.error || "Weekly allowance exceeded" 
          } 
        });
        await prisma.video.update({ 
          where: { id: videoId }, 
          data: { 
            renderStatus: "failed", 
            errorMessage: reservation.error || "Weekly allowance exceeded" 
          } 
        });
        return NextResponse.json(
          {
            error: reservation.error || "Weekly allowance exceeded.",
            allowance: {
              remaining: entitlement.weeklyAllowance.remaining,
              limit: entitlement.weeklyAllowance.limit,
              resetDate: entitlement.weeklyAllowance.resetDate
            }
          },
          { status: 402 }
        );
      }
      
      creditsRemaining = reservation.remaining;
    }
  } catch (error) {
    if (usesWeekly) {
      await UsageLedgerService.releaseAllowance(
        authContext.orgId,
        videoId
      ).catch((releaseError) => {
        console.error("Failed to release allowance after export error:", releaseError);
      });
    }
    await releaseRenderCredit(authContext.orgId, videoId).catch(() => undefined);
    console.error("Reaction export could not be queued", error);
    return NextResponse.json({ error: "The export could not be queued. The allowance was returned." }, { status: 503 });
  }

  kickRenderQueue();
  return NextResponse.json(
    {
      status: "queued",
      jobId: videoId,
      videoId,
      creditsRemaining,
      narration: "none",
      pollUrl: `/api/v1/videos/render/status?jobId=${videoId}`,
      allowance: usesWeekly ? {
        status: "reserved", // Will be "committed" after render succeeds or "released" on failure
        remaining: creditsRemaining,
        limit: entitlement.weeklyAllowance.limit,
        resetDate: entitlement.weeklyAllowance.resetDate
      } : undefined
    },
    { status: 202 },
  );
}
