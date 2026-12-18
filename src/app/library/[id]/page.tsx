import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { LibraryClipActions } from "@/components/library/LibraryClipActions";
import { prisma } from "@/db/client";
import { isFreshRelease, isPubliclyListable } from "@/lib/library/catalogPolicy";
import { getAuthContext } from "@/lib/auth/getAuthContext";
import { libraryObjectKind } from "@/lib/library/publishPolicy";
import { presignLibraryRead } from "@/lib/storage/libraryObjects";
import { EntitlementService } from "@/lib/services/EntitlementService";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo/schema";
import { Breadcrumbs } from "@/components/marketing/breadcrumbs";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  await connection();
  const { id } = await params;
  const now = new Date();
  const asset = await prisma.reactionAsset.findUnique({
    where: { id },
    select: { title: true, description: true, status: true, license: { select: { commercialUse: true, expiresAt: true } } },
  }).catch(() => null);
  const listable = Boolean(asset?.license && isPubliclyListable({
    status: asset.status,
    commercialUse: asset.license.commercialUse,
    expiresAt: asset.license.expiresAt,
    now,
  }));
  if (!asset || !listable) notFound();
  return pageMetadata({
    title: `${asset.title} — Tikreels`,
    description: (asset.description ?? "").trim().slice(0, 140) || `${asset.title} is a reaction clip for marketing a SaaS, website, or app.`,
    path: `/library/${id}`,
  });
}

export default async function LibraryClipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const now = new Date();
  const asset = await prisma.reactionAsset.findUnique({
    where: { id },
    select: { status: true, license: { select: { commercialUse: true, expiresAt: true } } },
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
          entitled = entitlementCheck.isLifetime || entitlementCheck.hasLegacy;
        } else if (asset.pool === "subscriber") {
          entitled = entitlementCheck.isMonthlyActive;
        } else if (asset.pool === "batch" && batchLinks.length > 0) {
          entitled = entitlementCheck.isMonthlyActive || batchLinks.some((link) =>
            entitlementCheck.purchasedBatchIds.includes(link.batchId)
          );
        } else if (asset.pool == null) {
          entitled = entitlementCheck.hasLegacy;
        }
      }
    }
  }
  
  const videoUrl =
    entitled && asset.originalKey && libraryObjectKind(asset.originalKey) === "original"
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
    <div className="flex min-h-screen flex-col bg-[#0B0C0E] text-[#F5F6F7]">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12 lg:py-16">
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/library", label: "Library" }, { label: asset.title }]} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBreadcrumbJsonLd([
          { name: "Home", url: absoluteUrl("/") },
          { name: "Library", url: absoluteUrl("/library") },
          { name: asset.title, url: absoluteUrl(`/library/${asset.id}`) },
        ])) }} />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div>
          {videoUrl ? (
            <video className="aspect-[9/16] w-full rounded-2xl bg-black" src={videoUrl} controls playsInline />
          ) : (
            <div className="flex aspect-[9/16] items-end rounded-2xl bg-[#171717] p-5 text-sm text-white">
              {entitled ? "This clip has no video yet." : "Playback opens with the plan that includes this clip."}
            </div>
          )}
          <p className="mt-3 text-xs text-[#A4A9B1]">{Math.round(asset.durationMs / 1000)}s · {asset.aspectRatio}</p>
        </div>
        <div>
          <Link href="/library" className="text-sm text-[#A4A9B1]">Back to library</Link>
          <h1 className="mt-4 text-4xl font-medium tracking-tight text-white">{asset.title}</h1>
          {asset.creatorName ? <p className="mt-2 text-sm text-[#F5F6F7]">{asset.creatorName}</p> : null}
          {isFreshRelease(asset.publishedAt, now) ? <p className="mt-2 text-sm text-[#E7B66F]">New this week</p> : null}
          <p className="mt-4 max-w-xl text-sm leading-7 text-[#A4A9B1]">{asset.description}</p>
          <p className="mt-6 text-sm text-[#A4A9B1]">
            {asset.category?.name ?? "Uncategorized"}
            {asset.license.paidAdUse ? " · Paid ads allowed" : " · Paid ads not included"}
          </p>
          {asset.license.attribution ? <p className="mt-2 text-sm text-[#A4A9B1]">Credit: {asset.license.attribution}</p> : null}
          <p className="mt-6 text-sm">{lockCopy}</p>
          <div className="mt-6">
            {authContext ? (
              <LibraryClipActions assetId={asset.id} entitled={entitled} />
            ) : (
              <Link href="/sign-in" className="inline-flex h-11 items-center rounded-full bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408]">Sign in to continue</Link>
            )}
          </div>
        </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
