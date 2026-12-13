import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LibraryClipActions } from "@/components/library/LibraryClipActions";
import { prisma } from "@/db/client";
import { isPubliclyListable } from "@/lib/library/catalogPolicy";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { presignLibraryRead } from "@/lib/storage/libraryObjects";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const asset = await prisma.reactionAsset.findUnique({ where: { id }, select: { title: true, status: true } }).catch(() => null);
  if (!asset || asset.status !== "published") return { title: "Clip" };
  return { title: asset.title, description: "Published reaction clip." };
}

export default function LibraryClipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<p className="px-6 py-16 text-sm">Loading clip.</p>}>
      <LibraryClip params={params} />
    </Suspense>
  );
}

async function LibraryClip({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const now = new Date();
  const { id } = await params;
  const asset = await prisma.reactionAsset.findUnique({
    where: { id },
    include: { license: true, category: true },
  }).catch(() => null);

  if (
    !asset?.license ||
    !isPubliclyListable({
      status: asset.status,
      commercialUse: asset.license.commercialUse,
      expiresAt: asset.license.expiresAt,
      now,
    })
  ) {
    notFound();
  }

  const authContext = await getAuthContext().catch(() => null);
  const batchLinks = authContext
    ? await prisma.releaseBatchAsset.findMany({
        where: { assetId: asset.id, batch: { status: "published" } },
        select: { batchId: true },
      })
    : [];
  
  // Use EntitlementService to check access
  let entitled = false;
  if (authContext) {
    const isAdmin = isPlatformAdmin(authContext.userId);
    if (isAdmin) {
      entitled = true;
    } else {
      const entitlementCheck = await EntitlementService.getEntitlementCheck(authContext.orgId).catch(() => null);
      if (entitlementCheck) {
        if (asset.pool === "launch") {
          entitled = entitlementCheck.hasLifetime || entitlementCheck.legacyLibrary;
        } else if (asset.pool === "subscriber") {
          entitled = entitlementCheck.hasLifetime || entitlementCheck.hasMonthly;
        } else if (asset.pool === "batch" && batchLinks.length > 0) {
          entitled = batchLinks.some((link) =>
            entitlementCheck.contentPacks.some((pack) => pack.batchId === link.batchId)
          );
        }
      }
    }
  }
  
  const videoUrl =
    asset.originalKey && libraryObjectKind(asset.originalKey) === "original"
      ? await presignLibraryRead(asset.originalKey)
      : null;

  const lockCopy = entitled
    ? "This clip is included in the current plan."
    : asset.pool === "launch"
      ? "Lifetime unlocks this clip."
      : asset.pool === "subscriber"
        ? "Monthly unlocks this clip while the plan is active."
        : asset.pool === "batch"
          ? "A content pack unlocks this release."
          : "This clip is not in a plan yet.";

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#171717]">
      <Navbar />
      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-10 px-6 py-12 lg:grid-cols-[minmax(0,420px)_1fr] lg:py-16">
        <div>
          {videoUrl ? (
            <video className="aspect-[9/16] w-full rounded-2xl bg-black" src={videoUrl} controls playsInline />
          ) : (
            <div className="flex aspect-[9/16] items-end rounded-2xl bg-[#171717] p-5 text-sm text-white">This clip has no video yet.</div>
          )}
          <p className="mt-3 text-xs text-[#737373]">{Math.round(asset.durationMs / 1000)}s · {asset.aspectRatio}</p>
        </div>
        <div>
          <Link href="/library" className="text-sm text-[#737373]">Back to library</Link>
          <h1 className="mt-4 text-4xl font-medium tracking-tight">{asset.title}</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#737373]">{asset.description}</p>
          <p className="mt-6 text-sm text-[#737373]">
            {asset.category?.name ?? "Uncategorized"}
            {asset.license.paidAdUse ? " · Paid ads allowed" : " · Paid ads not included"}
          </p>
          {asset.license.attribution ? <p className="mt-2 text-sm text-[#737373]">Credit: {asset.license.attribution}</p> : null}
          <p className="mt-6 text-sm">{lockCopy}</p>
          <div className="mt-6">
            {authContext ? (
              <LibraryClipActions assetId={asset.id} entitled={entitled} />
            ) : (
              <Link href="/sign-in" className="inline-flex h-11 items-center rounded-lg bg-[#6D5CE7] px-4 text-sm font-medium text-white">Sign in to continue</Link>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
