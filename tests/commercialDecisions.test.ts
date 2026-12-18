import fs from "fs";
import { COMMERCIAL_POLICY } from "../src/lib/billing/commercialPolicy";
import { utcWeekKey } from "../src/lib/billing/commercialRules";
import { grantCommercialEntitlement } from "../src/lib/billing/grantCommercialEntitlement";
import { UsageLedgerService } from "../src/lib/services/UsageLedgerService";
import { EntitlementService } from "../src/lib/services/EntitlementService";
import { prisma } from "../src/db/client";

function loadEnvFile(path: string) {
  if (!fs.existsSync(path)) return;
  for (const line of fs.readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match?.[1] || process.env[match[1]]) continue;
    process.env[match[1]] = (match[2] ?? "").replace(/^"|"$/g, "");
  }
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

loadEnvFile(".env");
loadEnvFile(".env.local");

async function main() {
  const policy = await prisma.commercialPolicy.findUnique({ where: { id: COMMERCIAL_POLICY.id } });
  assert(policy?.weekTimezone === COMMERCIAL_POLICY.weekTimezone, "The database policy timezone must be UTC.");
  assert(policy?.weekStartsOn === COMMERCIAL_POLICY.weekStartsOn, "The database policy week must start on Monday.");
  assert(policy?.weekStartsAt === COMMERCIAL_POLICY.weekStartsAt, "The database policy week must start at 00:00.");
  assert(policy?.refundBehavior === COMMERCIAL_POLICY.refundBehavior, "The database refund decision must keep completed renders.");

  const monday = new Date("2026-12-14T00:00:00.000Z");
  const previousSunday = new Date("2026-12-13T23:59:00.000Z");
  assert(utcWeekKey(monday) !== utcWeekKey(previousSunday), "Monday 00:00 UTC starts a new allowance week.");

  const suffix = Date.now().toString(36);
  const user = await prisma.user.create({
    data: { id: `proof-user-${suffix}`, email: `proof-${suffix}@example.com` },
  });
  const org = await prisma.organization.create({
    data: { name: `proof ${suffix}`, slug: `proof-${suffix}`, billingEmail: user.email },
  });
  const project = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdByUserId: user.id,
      name: "proof",
      targetUrl: "https://example.com",
      brandName: "Proof",
    },
  });
  const script = await prisma.script.create({
    data: {
      projectId: project.id,
      angleType: "negative_hook",
      hookText: "hook",
      bodyText: "body",
      ctaText: "cta",
      fullScriptText: "script",
      captionCopy: "caption",
    },
  });
  const video = await prisma.video.create({
    data: {
      projectId: project.id,
      organizationId: org.id,
      scriptId: script.id,
      renderStatus: "completed",
      videoUrl: "https://example.com/finished.mp4",
    },
  });

  try {
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: org.id,
        kind: "launch_library",
        status: "active",
        provider: "polar",
        providerEventId: `proof-grant-${suffix}`,
      },
    });

    const before = await EntitlementService.getWeeklyAllowance(org.id);
    const reserved = await UsageLedgerService.reserveAllowance(org.id, video.id, "export_reaction_video");
    assert(reserved.success, reserved.error || "The export should reserve one allowance.");
    const afterReserve = await EntitlementService.getWeeklyAllowance(org.id);
    assert(afterReserve.used === before.used + 1, "One export must consume one weekly use while it is reserved.");

    const released = await UsageLedgerService.releaseAllowance(org.id, video.id);
    assert(released.success, released.error || "A failed render must release the reservation.");
    const afterRelease = await EntitlementService.getWeeklyAllowance(org.id);
    assert(afterRelease.used === before.used, "A released render must not keep the allowance.");

    const reservedAgain = await UsageLedgerService.reserveAllowance(org.id, video.id, "export_reaction_video");
    assert(reservedAgain.success, reservedAgain.error || "The same file can be reserved again after a failure.");
    const committed = await UsageLedgerService.commitAllowance(org.id, video.id);
    assert(committed.success, committed.error || "A successful export must commit the allowance.");

    const publish = await UsageLedgerService.reserveAllowance(org.id, video.id, "publish_reaction_video");
    assert(publish.success, publish.error || "Publishing the same file must not be rejected.");
    const afterPublish = await EntitlementService.getWeeklyAllowance(org.id);
    assert(afterPublish.used === before.used + 1, "Publishing the same finished file must not take a second allowance.");
    const row = await prisma.usageReservation.findUnique({
      where: { organizationId_videoId: { organizationId: org.id, videoId: video.id } },
    });
    assert(row?.status === "committed", "The shared reservation stays committed.");
    assert(row?.timezone === COMMERCIAL_POLICY.weekTimezone, "The reservation stores the policy timezone.");

    const refunded = await grantCommercialEntitlement({
      organizationId: org.id,
      providerEventId: `proof-grant-${suffix}`,
      kind: "launch_library",
      refunded: true,
    });
    assert(refunded?.status === "refunded", "A refund revokes future access.");
    const kept = await prisma.video.findUnique({ where: { id: video.id } });
    assert(kept?.renderStatus === "completed" && kept.videoUrl === "https://example.com/finished.mp4", "A refund keeps the completed render.");
    const keptUse = await prisma.usageReservation.findUnique({
      where: { organizationId_videoId: { organizationId: org.id, videoId: video.id } },
    });
    assert(keptUse?.status === "committed", "A refund does not return an allowance that was already used.");
    const access = await EntitlementService.getEntitlementCheck(org.id);
    assert(access.weeklyLimit === 0 && access.isLifetime === false, "A refunded Lifetime plan cannot export again.");
  } finally {
    await prisma.organization.delete({ where: { id: org.id } });
    await prisma.user.delete({ where: { id: user.id } });
  }

  console.log("allowance, refund, and week policy checks passed");
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}).finally(() => prisma.$disconnect());
