import { NextResponse } from "next/server";
import { prisma } from "@/db/client";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";
import { inventorySummary, operationFailure } from "@/lib/library/adminOperations";
import { utcWeekKey } from "@/lib/billing/commercialRules";

export async function GET() {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const weekKey = utcWeekKey(new Date());
  const [grouped, batches, renders, posts, usage, packs] = await Promise.all([
    prisma.reactionAsset.groupBy({
      by: ["status", "pool"],
      _count: { _all: true },
    }),
    prisma.releaseBatch.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { _count: { select: { assets: true } } },
    }),
    prisma.renderJob.findMany({
      where: { status: "failed" },
      orderBy: { updatedAt: "desc" },
      take: 20,
      select: { id: true, errorMessage: true, updatedAt: true },
    }),
    prisma.scheduledPost.findMany({
      where: { publishStatus: "failed" },
      orderBy: { updatedAt: "desc" },
      take: 20,
      select: {
        id: true,
        errorLog: true,
        updatedAt: true,
        socialAccount: { select: { platform: true, accountHandle: true } },
      },
    }),
    prisma.usageReservation.groupBy({
      by: ["status"],
      where: { weekKey },
      _count: { _all: true },
    }),
    prisma.commercialEntitlement.findMany({
      where: { kind: "content_pack" },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        organizationId: true,
        status: true,
        batch: { select: { title: true } },
      },
    }),
  ]);

  return NextResponse.json({
    weekKey,
    inventory: inventorySummary(grouped.map((row) => ({ status: row.status, pool: row.pool, count: row._count._all }))),
    batches: batches.map((batch) => ({
      id: batch.id,
      slug: batch.slug,
      title: batch.title,
      status: batch.status,
      assetCount: batch._count.assets,
      packConfigured: Boolean(batch.polarProductId),
    })),
    renderFailures: renders.map((job) => ({ ...operationFailure({ id: job.id, message: job.errorMessage }), at: job.updatedAt })),
    publishFailures: posts.map((post) => ({
      ...operationFailure({ id: post.id, message: post.errorLog }),
      at: post.updatedAt,
      platform: post.socialAccount.platform,
      handle: post.socialAccount.accountHandle,
    })),
    usage: usage.map((row) => ({ status: row.status, count: row._count._all })),
    packs: packs.map((pack) => ({
      organizationId: pack.organizationId,
      status: pack.status,
      batchTitle: pack.batch?.title ?? "Removed batch",
    })),
  });
}
