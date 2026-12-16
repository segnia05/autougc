import { Prisma } from "@prisma/client";
import { prisma } from "@/db/client";
import { isPlatformAdmin } from "@/lib/auth/platformAdmin";
import { canUseReactionAsset, utcWeekKey, weeklyAllowance, type AssetPool } from "@/lib/billing/commercialRules";

export async function commercialProfile(organizationId: string, now = new Date()) {
  const [rows, legacy] = await Promise.all([
    prisma.commercialEntitlement.findMany({
      where: { organizationId, status: "active" },
      select: { kind: true, batchId: true, periodEndsAt: true },
    }),
    prisma.libraryEntitlement.findFirst({
      where: { organizationId, status: "active" },
      select: { id: true },
    }),
  ]);
  const monthly = rows.find((row) => row.kind === "subscription_library");
  const monthlyActive = Boolean(monthly && (!monthly.periodEndsAt || monthly.periodEndsAt > now));
  const launch = rows.some((row) => row.kind === "launch_library");
  const packIds = new Set(rows.filter((row) => row.kind === "content_pack" && row.batchId).map((row) => row.batchId as string));
  return {
    launch,
    monthlyActive,
    packIds,
    legacyLibrary: Boolean(legacy),
    allowance: weeklyAllowance({ launch, monthlyActive }),
  };
}

export async function canEditAsset(input: {
  organizationId: string;
  userId: string;
  pool: AssetPool;
  batchIds: string[];
  now?: Date;
}): Promise<boolean> {
  if (isPlatformAdmin(input.userId)) return true;
  const profile = await commercialProfile(input.organizationId, input.now);
  const ownsPack = input.batchIds.some((id) => profile.packIds.has(id));
  return canUseReactionAsset({
    isAdmin: false,
    pool: input.pool,
    hasLaunch: profile.launch,
    hasActiveSubscription: profile.monthlyActive,
    ownsPack,
    legacyLibrary: profile.legacyLibrary,
  });
}

export async function reserveWeeklyUse(organizationId: string, videoId: string, now = new Date()) {
  const profile = await commercialProfile(organizationId, now);
  if (profile.allowance <= 0) return { ok: false as const, error: "A Lifetime or Monthly plan is required before exporting." };
  const weekKey = utcWeekKey(now);
  try {
    return await prisma.$transaction(async (tx) => {
      const existing = await tx.usageReservation.findUnique({
        where: { organizationId_videoId: { organizationId, videoId } },
      });
      if (existing && existing.status !== "released") return { ok: true as const, already: true };
      const used = await tx.usageReservation.count({
        where: { organizationId, weekKey, status: { in: ["reserved", "committed"] } },
      });
      if (used >= profile.allowance) {
        return { ok: false as const, error: `The weekly allowance of ${profile.allowance} is used.` };
      }
      if (existing) {
        await tx.usageReservation.update({
          where: { id: existing.id },
          data: { status: "reserved", weekKey, timezone: "UTC", reason: "export" },
        });
      } else {
        await tx.usageReservation.create({
          data: { organizationId, videoId, weekKey, timezone: "UTC", status: "reserved", reason: "export" },
        });
      }
      return { ok: true as const, already: false };
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: true as const, already: true };
    }
    throw error;
  }
}

export async function commitWeeklyUse(organizationId: string, videoId: string) {
  await prisma.usageReservation.updateMany({
    where: { organizationId, videoId, status: "reserved" },
    data: { status: "committed", reason: "finished_output" },
  });
}

export async function releaseWeeklyUse(organizationId: string, videoId: string) {
  await prisma.usageReservation.updateMany({
    where: { organizationId, videoId, status: "reserved" },
    data: { status: "released", reason: "failed" },
  });
}

export async function weeklyRemaining(organizationId: string, now = new Date()) {
  const profile = await commercialProfile(organizationId, now);
  if (profile.allowance <= 0) return { allowance: 0, remaining: 0 };
  const used = await prisma.usageReservation.count({
    where: { organizationId, weekKey: utcWeekKey(now), status: { in: ["reserved", "committed"] } },
  });
  return { allowance: profile.allowance, remaining: Math.max(0, profile.allowance - used) };
}
