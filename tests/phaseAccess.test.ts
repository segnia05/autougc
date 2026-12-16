import { projectDocumentSchema } from "../src/lib/library/projectDocument";
import { canUseReactionAsset, utcWeekKey } from "../src/lib/billing/commercialRules";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const v1 = projectDocumentSchema.safeParse({
  schemaVersion: 1,
  elements: [{
    id: "overlay",
    type: "text",
    startMs: 0,
    endMs: 1000,
    position: { x: 0.5, y: 0.4 },
    content: "Hello",
    style: { fontSize: 48, color: "#FFFFFF", align: "center", weight: "bold" },
  }],
});
assert(v1.success, "version 1 documents still parse");

const badCaption = projectDocumentSchema.safeParse({
  schemaVersion: 2,
  elements: [],
  captions: [{
    id: "cue",
    startMs: 500,
    endMs: 500,
    text: "Same time",
    style: { fontSize: 36, color: "#FFFFFF", align: "center", weight: "semibold" },
  }],
});
assert(!badCaption.success, "a caption that does not end after it starts is rejected");

const rows = [
  ["admin", true, null, false, false, false, false, true],
  ["unclassified customer", false, null, true, true, true, false, false],
  ["launch with lifetime", false, "launch", true, false, false, false, true],
  ["launch without lifetime", false, "launch", false, true, true, false, false],
  ["subscriber active", false, "subscriber", false, true, false, false, true],
  ["subscriber expired", false, "subscriber", true, false, false, false, false],
  ["pack owned", false, "batch", false, false, true, false, true],
  ["batch with monthly", false, "batch", false, true, false, false, true],
  ["batch without access", false, "batch", true, false, false, false, false],
  ["legacy launch", false, "launch", false, false, false, true, true],
] as const;

for (const [name, isAdmin, pool, hasLaunch, hasActiveSubscription, ownsPack, legacyLibrary, expected] of rows) {
  const actual = canUseReactionAsset({ isAdmin, pool, hasLaunch, hasActiveSubscription, ownsPack, legacyLibrary });
  assert(actual === expected, `${name} access`);
}

const monday = utcWeekKey(new Date("2026-12-07T00:00:00.000Z"));
const previous = utcWeekKey(new Date("2026-12-06T23:00:00.000Z"));
assert(monday !== previous, "the previous UTC week is excluded");

console.log("phase access and document checks passed");
