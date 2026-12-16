import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/db/client";
import { requirePlatformAdmin } from "@/lib/library/requirePlatformAdmin";

const createSchema = z.object({
  slug: z.string().trim().min(1).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(140),
  polarProductId: z.string().trim().min(1).max(120).nullable().optional(),
});

export async function GET() {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const [batches, failedJobs] = await Promise.all([
    prisma.releaseBatch.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      include: { _count: { select: { assets: true } } },
    }),
    prisma.renderJob.findMany({
      where: { status: "failed" },
      orderBy: { updatedAt: "desc" },
      take: 20,
      select: { id: true, videoId: true, errorMessage: true, updatedAt: true },
    }),
  ]);
  return NextResponse.json({ batches, failedJobs });
}

export async function POST(request: Request) {
  const gate = await requirePlatformAdmin();
  if (gate.response) return gate.response;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the batch title and slug." }, { status: 400 });
  const batch = await prisma.releaseBatch.create({
    data: {
      slug: parsed.data.slug,
      title: parsed.data.title,
      polarProductId: parsed.data.polarProductId || null,
    },
  });
  return NextResponse.json({ batch }, { status: 201 });
}
