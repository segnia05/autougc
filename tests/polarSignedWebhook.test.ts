import fs from "fs";
import { Webhook } from "svix";
import { processPolarWebhook } from "../src/lib/billing/polarProvider";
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

function configured(value: string | undefined): boolean {
  if (!value) return false;
  return !value.includes("...") && !value.includes("CHANGE_ME") && value !== "prod_...";
}

loadEnvFile(".env");
loadEnvFile(".env.local");

async function main() {
  const liveLifetime = configured(process.env.POLAR_LIFETIME_PRODUCT_ID);
  const liveMonthly = configured(process.env.POLAR_MONTHLY_PRODUCT_ID);
  const liveSecret = configured(process.env.POLAR_WEBHOOK_SECRET);
  if (!liveLifetime || !liveMonthly || !liveSecret) {
    console.log("live-polar-products missing");
  }

  const productId = liveLifetime ? process.env.POLAR_LIFETIME_PRODUCT_ID! : "prod_proof_lifetime";
  const secret = liveSecret ? process.env.POLAR_WEBHOOK_SECRET! : "whsec_dGVzdC1wcm9vZi1zZWNyZXQta2V5LTMyYnl0ZXM=";
  process.env.POLAR_LIFETIME_PRODUCT_ID = productId;
  process.env.POLAR_WEBHOOK_SECRET = secret;

  const suffix = Date.now().toString(36);
  const org = await prisma.organization.create({
    data: { name: `webhook ${suffix}`, slug: `webhook-${suffix}`, billingEmail: `webhook-${suffix}@example.com` },
  });
  const webhookId = `msg_proof_${suffix}`;
  const orderId = `order_proof_${suffix}`;
  const payload = JSON.stringify({
    type: "order.paid",
    data: {
      id: orderId,
      product_id: productId,
      metadata: { organizationId: org.id },
    },
  });
  const timestamp = new Date();
  const signature = new Webhook(secret).sign(webhookId, timestamp, payload);
  const headers = {
    "webhook-id": webhookId,
    "webhook-timestamp": Math.floor(timestamp.getTime() / 1000).toString(),
    "webhook-signature": signature,
  };

  try {
    const first = await processPolarWebhook(payload, headers);
    assert(first.handled && !first.skipped, first.error || "The signed webhook should grant access.");
    const second = await processPolarWebhook(payload, headers);
    assert(second.handled && second.skipped && second.reason === "duplicate_event", "A second delivery must not grant again.");
    const rows = await prisma.commercialEntitlement.findMany({
      where: { organizationId: org.id, kind: "launch_library" },
    });
    assert(rows.length === 1 && rows[0]?.status === "active", "One signed payment creates one Lifetime entitlement.");
    console.log(liveLifetime && liveMonthly && liveSecret ? "signed webhook proof used the configured Polar product ids" : "signed webhook proof used a process-local product id because Polar product ids are not in the environment");
  } finally {
    await prisma.webhookEvent.deleteMany({ where: { provider: "polar", eventId: webhookId } });
    await prisma.commercialEntitlement.deleteMany({ where: { organizationId: org.id } });
    await prisma.auditEvent.deleteMany({ where: { organizationId: org.id } });
    await prisma.organization.delete({ where: { id: org.id } });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}).finally(() => prisma.$disconnect());
