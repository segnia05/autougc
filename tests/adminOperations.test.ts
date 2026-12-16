import { inventorySummary, operationFailure } from "../src/lib/library/adminOperations";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const summary = inventorySummary([
  { status: "published", pool: "launch", count: 2 },
  { status: "published", pool: null, count: 1 },
  { status: "draft", pool: "subscriber", count: 4 },
]);
assert(summary.byStatus.published === 3, "published clips add across pools");
assert(summary.byStatus.draft === 4, "draft clips stay separate");
assert(summary.byPool.unclassified === 1, "a missing pool is unclassified");
assert(summary.byPool.launch === 2, "launch inventory is counted");

const failure = operationFailure({ id: "job", message: "Render failed at https://cdn.example.com/secret.mp4" });
assert(!failure.message.includes("https://"), "failure text does not keep a media URL");
assert(failure.id === "job", "the job id stays visible");

console.log("admin operations checks passed");
