import { NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { libraryStorageStatus, presignLibraryRead } from "@/lib/storage/libraryObjects";
import { EntitlementService } from "@/lib/services/EntitlementService";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authContext = await getAuthContext(request);
  if (!authContext) {
    return NextResponse.json({ error: "Sign in to play this clip." }, { status: 401 });
  }
  const { id } = await context.params;
  const admin = isPlatformAdmin(authContext.userId);
  if (!admin) {
    const access = await EntitlementService.checkAssetAccess(authContext.orgId, id);
    if (!access.canAccess) {
      return NextResponse.json({ error: access.reason || "This clip is not included in your plan." }, { status: 403 });
    }
  }
  const asset = await prisma.reactionAsset.findUnique({
    where: { id },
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
    return NextResponse.json({ error: "Preview is not available." }, { status: 404 });
  }
  const previewKey = asset.previewKey && libraryObjectKind(asset.previewKey) === "preview" ? asset.previewKey : null;
  const key = previewKey || asset.originalKey;
  if (!key || libraryObjectKind(key) !== (previewKey ? "preview" : "original")) {
    return NextResponse.json({ error: "This clip has no video." }, { status: 404 });
  }
  const storage = libraryStorageStatus();
  if (!storage.configured) {
    return NextResponse.json({ error: "Video delivery is not configured." }, { status: 503 });
  }
  const url = await presignLibraryRead(key);
  if (!url) return NextResponse.json({ error: "Video delivery is not configured." }, { status: 503 });
  return NextResponse.json({ url, expiresInSeconds: 600 });
}
