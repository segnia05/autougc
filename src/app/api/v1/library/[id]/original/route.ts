import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { prisma } from "@/db/client";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { libraryStorageStatus, presignLibraryRead } from "@/lib/storage/libraryObjects";
import { EntitlementService } from "@/lib/services/EntitlementService";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authContext = await getAuthContext();
  if (!authContext) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }
  const { id } = await context.params;
  if (!isPlatformAdmin(authContext.userId)) {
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
    return NextResponse.json({ error: "Original file is not available." }, { status: 404 });
  }
  if (!asset.license.downloadAllowed) {
    return NextResponse.json({ error: "This license does not allow original download." }, { status: 403 });
  }
  if (libraryObjectKind(asset.originalKey ?? "") !== "original" || !asset.originalKey) {
    return NextResponse.json({ error: "Original file is not available." }, { status: 404 });
  }
  const storage = libraryStorageStatus();
  if (!storage.configured) {
    return NextResponse.json({ error: "Object storage is not configured." }, { status: 503 });
  }
  const url = await presignLibraryRead(asset.originalKey);
  if (!url) return NextResponse.json({ error: "Object storage is not configured." }, { status: 503 });
  return NextResponse.json({ url, expiresInSeconds: 600 });
}
