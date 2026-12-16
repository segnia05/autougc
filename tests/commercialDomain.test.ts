import fs from "fs";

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

async function expectUnique(action: () => Promise<unknown>) {
  try {
    await action();
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    assert(code === "P2002", `Expected a unique constraint violation, received ${code || "another error"}.`);
    return;
  }
  assert(false, "A duplicate row was inserted.");
}

async function main() {
  const { PrismaClient } = await import("@prisma/client");
  const prisma = new PrismaClient();
  const suffix = Date.now().toString(36);
  const org = await prisma.organization.create({
    data: {
      name: `phase1 ${suffix}`,
      slug: `phase1-${suffix}`,
      billingEmail: `phase1-${suffix}@example.com`,
    },
  });
  const batchA = await prisma.releaseBatch.create({
    data: { slug: `batch-a-${suffix}`, title: "Batch A", status: "draft", updatedAt: new Date() },
  });
  const batchB = await prisma.releaseBatch.create({
    data: { slug: `batch-b-${suffix}`, title: "Batch B", status: "draft", updatedAt: new Date() },
  });
  try {
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: org.id,
        kind: "launch_library",
        status: "active",
        providerEventId: `evt-launch-${suffix}`,
      },
    });
    await expectUnique(() =>
      prisma.commercialEntitlement.create({
        data: {
          organizationId: org.id,
          kind: "launch_library",
          status: "active",
          providerEventId: `evt-launch-2-${suffix}`,
        },
      }),
    );
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: org.id,
        kind: "content_pack",
        status: "active",
        batchId: batchA.id,
        providerEventId: `evt-pack-a-${suffix}`,
      },
    });
    await expectUnique(() =>
      prisma.commercialEntitlement.create({
        data: {
          organizationId: org.id,
          kind: "content_pack",
          status: "active",
          batchId: batchA.id,
          providerEventId: `evt-pack-a2-${suffix}`,
        },
      }),
    );
    await prisma.commercialEntitlement.create({
      data: {
        organizationId: org.id,
        kind: "content_pack",
        status: "active",
        batchId: batchB.id,
        providerEventId: `evt-pack-b-${suffix}`,
      },
    });
    await prisma.webhookEvent.create({
      data: { provider: "polar", eventId: `wh-${suffix}`, type: "order.paid", payloadHash: "abc" },
    });
    await expectUnique(() =>
      prisma.webhookEvent.create({
        data: { provider: "polar", eventId: `wh-${suffix}`, type: "order.paid", payloadHash: "abc" },
      }),
    );

    const asset = await prisma.reactionAsset.create({ data: { title: `phase1 ${suffix}` } });
    const shock = await prisma.emotion.create({ data: { slug: `shock-${suffix}`, name: "Shock" } });
    const laugh = await prisma.emotion.create({ data: { slug: `laugh-${suffix}`, name: "Laugh" } });
    await prisma.reactionAssetEmotion.create({
      data: { assetId: asset.id, emotionId: shock.id, isPrimary: true },
    });
    await expectUnique(() =>
      prisma.reactionAssetEmotion.create({
        data: { assetId: asset.id, emotionId: laugh.id, isPrimary: true },
      }),
    );
    const storedPool = await prisma.reactionAsset.findUnique({ where: { id: asset.id }, select: { pool: true } });
    assert(storedPool?.pool === null, "A new asset must stay unclassified until an admin sets its pool.");

    console.log("commercial domain constraints passed");
  } finally {
    await prisma.organization.delete({ where: { id: org.id } }).catch(() => undefined);
    await prisma.releaseBatch.deleteMany({ where: { slug: { in: [`batch-a-${suffix}`, `batch-b-${suffix}`] } } });
    await prisma.reactionAsset.deleteMany({ where: { title: `phase1 ${suffix}` } });
    await prisma.emotion.deleteMany({ where: { slug: { in: [`shock-${suffix}`, `laugh-${suffix}`] } } });
    await prisma.webhookEvent.deleteMany({ where: { eventId: `wh-${suffix}` } });
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "commercial domain test failed");
  process.exit(1);
});
