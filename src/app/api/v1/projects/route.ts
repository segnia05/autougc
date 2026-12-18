import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/client";
import { hasRole, isTenantContext, requireTenant, forbiddenResponse } from "@/lib/auth/requireTenant";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { emptyProjectDocument } from "@/lib/library/projectDocument";

const createSchema = z.object({
  sourceAssetId: z.string().uuid(),
});

export async function POST(request: Request) {
  const authContext = await requireTenant(request);
  if (!isTenantContext(authContext)) return authContext;
  if (!hasRole(authContext, "editor")) return forbiddenResponse("Editors can create projects.");

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a library clip." }, { status: 400 });
  }

  // Check library entitlement (Lifetime or Monthly subscription)
  const entitlement = await EntitlementService.getEntitlementCheck(authContext.orgId);
  const admin = isPlatformAdmin(authContext.userId);
  if (!admin && !entitlement.hasLibraryAccess) {
    return NextResponse.json(
      { 
        error: "Library access is required to open a clip in Studio. Upgrade to Lifetime ($149.99) or Monthly ($50/month).",
        entitlement: {
          hasAccess: false,
          planType: entitlement.planType,
        }
      },
      { status: 403 }
    );
  }

  // Check specific asset access (pool + batch entitlements)
  const assetAccess = await EntitlementService.checkAssetAccess(
    authContext.orgId,
    parsed.data.sourceAssetId
  );
  if (!admin && !assetAccess.canAccess) {
    return NextResponse.json(
      { 
        error: assetAccess.reason || "This clip is not included in your plan.",
        assetId: parsed.data.sourceAssetId,
        reason: assetAccess.reason
      },
      { status: 403 }
    );
  }

  // Fetch asset metadata for project initialization
  const asset = await prisma.reactionAsset.findUnique({
    where: { id: parsed.data.sourceAssetId },
    include: { license: true },
  });
  if (
    !asset?.license?.derivativeUse ||
    !isPubliclyListable({
      status: asset.status,
      commercialUse: asset.license.commercialUse,
      expiresAt: asset.license.expiresAt,
      now: new Date(),
    })
  ) {
    return NextResponse.json({ error: "This clip cannot be edited." }, { status: 404 });
  }

  const project = await prisma.videoProject.findFirst({
    where: {
      organizationId: authContext.orgId,
      sourceAssetId: asset.id,
      type: "reaction",
    },
    orderBy: { updatedAt: "desc" },
  }) ?? await prisma.videoProject.create({
    data: {
      organizationId: authContext.orgId,
      createdById: authContext.userId,
      type: "reaction",
      title: asset.title,
      aspectRatio: asset.aspectRatio === "1:1" || asset.aspectRatio === "16:9" ? asset.aspectRatio : "9:16",
      width: asset.width || 1080,
      height: asset.height || 1920,
      durationMs: asset.durationMs,
      sourceAssetId: asset.id,
      document: emptyProjectDocument(),
    },
  });

  return NextResponse.json({ project }, { status: 201 });
}
