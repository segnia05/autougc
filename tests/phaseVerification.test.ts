import { canUseReactionAsset, utcWeekKey, weeklyAllowance } from "../src/lib/billing/commercialRules";
import { nextLibraryEntitlementStatus } from "../src/lib/billing/libraryPurchase";
import { isPubliclyListable, publicCatalogSelect } from "../src/lib/library/catalogPolicy";
import { projectDocumentSchema } from "../src/lib/library/projectDocument";
import { reactionPreviewFit } from "../src/lib/video/reactionPreviewFit";
import { settlePublish } from "../src/lib/social/publishSettlement";
import { safeReturnPath } from "../src/lib/social/oauth";
import { platformCanFetchMedia } from "../src/lib/social/publishPolicy";
import { tikTokPublishResult } from "../src/workers/socialPublisher";
import { processPolarWebhook } from "../src/lib/billing/polarProvider";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const now = new Date("2026-12-11T12:00:00.000Z");
const rows: Array<[string, boolean]> = [
  ["launch lifetime", canUseReactionAsset({ isAdmin: false, pool: "launch", hasLaunch: true, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false })],
  ["subscriber active", canUseReactionAsset({ isAdmin: false, pool: "subscriber", hasLaunch: false, hasActiveSubscription: true, ownsPack: false, legacyLibrary: false })],
  ["subscriber expired", !canUseReactionAsset({ isAdmin: false, pool: "subscriber", hasLaunch: true, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false })],
  ["pack owned", canUseReactionAsset({ isAdmin: false, pool: "batch", hasLaunch: false, hasActiveSubscription: false, ownsPack: true, legacyLibrary: false })],
  ["pack missing", !canUseReactionAsset({ isAdmin: false, pool: "batch", hasLaunch: true, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false })],
  ["admin", canUseReactionAsset({ isAdmin: true, pool: null, hasLaunch: false, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false })],
];
for (const [name, ok] of rows) assert(ok, name);
assert(!isPubliclyListable({ status: "archived", commercialUse: true, expiresAt: null, now }), "archived clips stay out of the library");
assert(!isPubliclyListable({ status: "published", commercialUse: true, expiresAt: new Date("2026-12-01T00:00:00.000Z"), now }), "an expired license stays out of the library");

assert(nextLibraryEntitlementStatus("refunded", "paid") === "refunded", "a paid replay does not restore a refund");
assert(weeklyAllowance({ launch: true, monthlyActive: false }) === 50, "lifetime allowance");
assert(weeklyAllowance({ launch: false, monthlyActive: true }) === 100, "monthly allowance");
const firstExport = settlePublish({ accepted: true, platformPostId: "pub_1", reservation: "reserved" });
const sameVideo = settlePublish({ accepted: true, platformPostId: "pub_1", reservation: "committed" });
const failed = settlePublish({ accepted: false, reservation: "reserved" });
assert(firstExport.commit && !sameVideo.commit && failed.release, "one finished video uses one allowance, and a failure releases a reservation");
assert(utcWeekKey(new Date("2026-12-07T00:00:00.000Z")) !== utcWeekKey(new Date("2026-12-06T23:00:00.000Z")), "the previous UTC week is excluded");

const v1 = projectDocumentSchema.safeParse({
  schemaVersion: 1,
  elements: [{ id: "a", type: "text", startMs: 0, endMs: 1000, position: { x: 0.5, y: 0.4 }, content: "Hi", style: { fontSize: 48, color: "#FFFFFF", align: "center", weight: "bold" } }],
});
const badCaption = projectDocumentSchema.safeParse({
  schemaVersion: 2,
  elements: [],
  captions: [{ id: "c", startMs: 10, endMs: 10, text: "Nope", style: { fontSize: 32, color: "#FFFFFF", align: "center", weight: "semibold" } }],
});
assert(v1.success, "version 1 projects still parse");
assert(!badCaption.success, "a caption must end after it starts");
assert(reactionPreviewFit(360, 640, 720, 1280)?.scale === 0.5, "preview scale");

const missingId = tikTokPublishResult({ data: {} });
assert(!missingId.success && !missingId.postUrl, "TikTok without a publish id is a failure");
assert(platformCanFetchMedia("https://cdn.example.com/video.mp4"), "a public https file can be posted");
assert(!platformCanFetchMedia("http://localhost:3000/video.mp4"), "localhost cannot be posted");
assert(safeReturnPath("https://evil.example") === "/studio", "an external return path becomes Studio");

const selected = publicCatalogSelect();
assert(!("originalKey" in selected) && !("previewKey" in selected) && !("posterKey" in selected), "library cards do not select storage keys");

async function run() {
const unsigned = await processPolarWebhook("{}", {
  "webhook-id": "",
  "webhook-signature": "",
  "webhook-timestamp": "",
});
assert(unsigned.handled === false, "a webhook without a signature grants nothing");

console.log("phase verification checks passed");
}

run();
