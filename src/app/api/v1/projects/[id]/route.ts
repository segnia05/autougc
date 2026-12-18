import { NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { hasRole, isTenantContext, requireTenant, forbiddenResponse } from "@/lib/auth/requireTenant";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { fitProjectDocument, projectDocumentSchema } from "@/lib/library/projectDocument";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authContext = await requireTenant(request);
  if (!isTenantContext(authContext)) return authContext;
  const { id } = await context.params;
  const project = await prisma.videoProject.findFirst({
    where: { id, organizationId: authContext.orgId },
  });
  if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  // Check if organization still has access to the source asset
  if (project.sourceAssetId) {
    const assetAccess = await EntitlementService.checkAssetAccess(
      authContext.orgId,
      project.sourceAssetId
    );
    if (!isPlatformAdmin(authContext.userId) && !assetAccess.canAccess) {
      return NextResponse.json(
        { 
          error: "Your plan no longer includes this clip.",
          reason: assetAccess.reason,
          assetId: project.sourceAssetId
        },
        { status: 403 }
      );
    }
  }

  return NextResponse.json({ project });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authContext = await requireTenant(request);
  if (!isTenantContext(authContext)) return authContext;
  if (!hasRole(authContext, "editor")) return forbiddenResponse("Editors can update projects.");
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const title = typeof body?.title === "string" ? body.title.trim().slice(0, 140) : undefined;
  const sourceAssetId = typeof body?.sourceAssetId === "string" ? body.sourceAssetId : undefined;
  const hasDocument = body?.document !== undefined;
  const document = hasDocument ? projectDocumentSchema.safeParse(body.document) : null;
  if (document && !document.success) {
    return NextResponse.json({ error: "The project document is invalid." }, { status: 400 });
  }
  const existing = await prisma.videoProject.findFirst({
    where: { id, organizationId: authContext.orgId },
  });
  if (!existing) return NextResponse.json({ error: "Project not found." }, { status: 404 });

  let nextDuration = existing.durationMs;
  let nextWidth = existing.width;
  let nextHeight = existing.height;
  let nextAspect = existing.aspectRatio;
  if (sourceAssetId) {
    // Check entitlement for the new asset
    const assetAccess = await EntitlementService.checkAssetAccess(
      authContext.orgId,
      sourceAssetId
    );
    if (!isPlatformAdmin(authContext.userId) && !assetAccess.canAccess) {
      return NextResponse.json(
        { 
          error: assetAccess.reason || "This clip is not included in your plan.",
          assetId: sourceAssetId,
          reason: assetAccess.reason
        },
        { status: 403 }
      );
    }

    const asset = await prisma.reactionAsset.findUnique({
      where: { id: sourceAssetId },
      include: { license: true },
    });
    if (
      !asset?.license ||
      !isPubliclyListable({
        status: asset.status,
        commercialUse: asset.license.commercialUse,
        expiresAt: asset.license.expiresAt,
        now: new Date(),
      })
    ) {
      return NextResponse.json({ error: "That clip is not available." }, { status: 404 });
    }
    nextDuration = asset.durationMs;
    nextWidth = asset.width || existing.width;
    nextHeight = asset.height || existing.height;
    nextAspect = asset.aspectRatio === "1:1" || asset.aspectRatio === "16:9" ? asset.aspectRatio : "9:16";
  }

  const storedDocument = projectDocumentSchema.safeParse(existing.document);
  const baseDocument = document?.success ? document.data : storedDocument.success ? storedDocument.data : null;
  const fittedDocument = baseDocument ? fitProjectDocument(baseDocument, nextDuration) : null;

  const project = await prisma.videoProject.update({
    where: { id: existing.id },
    data: {
      title: title || undefined,
      document: fittedDocument ?? undefined,
      sourceAssetId,
      durationMs: nextDuration,
      width: nextWidth,
      height: nextHeight,
      aspectRatio: nextAspect,
    },
  });
  return NextResponse.json({ project });
}
