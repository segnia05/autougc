import { classifyPolarCommerceEvent, nextLibraryEntitlementStatus } from "../src/lib/billing/libraryPurchase";
import { publishBlockers } from "../src/lib/library/publishPolicy";

function assert(condition: unknown, message: string) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

const ready = {
  status: "draft",
  durationMs: 4000,
  width: 1080,
  height: 1920,
  posterKey: null,
  previewKey: null,
  originalKey: "library-originals/clip/original.mp4",
  pool: "launch" as const,
  hasBatch: false,
  now: new Date("2026-12-05T00:00:00.000Z"),
  license: {
    sourceType: "licensed",
    rightsHolder: "Studio",
    agreementRef: "AGR-1",
    commercialUse: true,
    derivativeUse: true,
    redistributionAllowed: false,
    expiresAt: null,
  },
};

assert(publishBlockers(ready).length === 0, "A complete clip should be publishable.");
assert(
  publishBlockers({ ...ready, pool: null }).some((item) => item.includes("Launch library")),
  "A clip without a library place must stay unpublished.",
);
assert(
  publishBlockers({ ...ready, pool: "batch", hasBatch: false }).some((item) => item.includes("weekly pack")),
  "A pack clip without a batch must stay unpublished.",
);
assert(
  publishBlockers({ ...ready, license: null }).some((item) => item.includes("license")),
  "A clip without a license must stay unpublished.",
);
assert(
  publishBlockers({ ...ready, originalKey: null }).some((item) => item.includes("reaction video")),
  "A clip without its video file must stay unpublished.",
);
assert(
  publishBlockers({ ...ready, originalKey: "renders/secret.mp4" }).some((item) => item.includes("reaction video")),
  "A video stored outside the library folder must be rejected.",
);
assert(
  publishBlockers({
    ...ready,
    license: { ...ready.license, redistributionAllowed: true },
  }).some((item) => item.includes("Redistribution")),
  "Redistribution must block publishing.",
);

assert(
  classifyPolarCommerceEvent({
    eventType: "order.paid",
    productId: "prod_library",
    purchase: "library",
    libraryProductId: "prod_library",
  }) === "library",
  "A matching library product is a library purchase.",
);
assert(
  classifyPolarCommerceEvent({
    eventType: "order.paid",
    productId: "prod_starter",
    purchase: null,
    libraryProductId: "prod_library",
  }) === "subscription",
  "A subscription order must stay on the credit path.",
);
assert(
  classifyPolarCommerceEvent({
    eventType: "order.paid",
    productId: "prod_other",
    purchase: "library",
    libraryProductId: "prod_library",
  }) === "library_unconfigured",
  "A library claim with the wrong product must not grant credits.",
);
assert(nextLibraryEntitlementStatus("refunded", "paid") === "refunded", "A refunded purchase must not become active again.");
assert(nextLibraryEntitlementStatus("active", "refunded") === "refunded", "A refund must revoke access.");
assert(nextLibraryEntitlementStatus(null, "paid") === "active", "A first paid event grants access.");

console.log("library publish and purchase checks passed");
