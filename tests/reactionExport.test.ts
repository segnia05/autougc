import { reactionFrameCount } from "../src/remotion/compositions/ReactionComposition";
import { reactionPreviewFit } from "../src/lib/video/reactionPreviewFit";
import { isProbablyMp4 } from "../src/lib/video/mp4Check";
import { refundDecision } from "../src/lib/billing/refundDecision";

function assert(condition: unknown, message: string) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

assert(reactionFrameCount(4000) === 120, "Four seconds should be 120 frames.");
assert(reactionFrameCount(0) === null, "A zero duration cannot be exported.");
assert(reactionFrameCount(61_000) === null, "Clips over 60 seconds are rejected.");

const fitted = reactionPreviewFit(360, 640, 720, 1280);
assert(fitted?.scale === 0.5, "Preview text must use half the composition size on a 360px frame.");
assert(fitted?.offsetX === 0 && fitted?.offsetY === 0, "A matching 9:16 frame should not letterbox.");
const letterboxed = reactionPreviewFit(400, 400, 720, 1280);
assert(letterboxed !== null && letterboxed.offsetX > 0 && letterboxed.scale === 400 / 1280, "A square frame letterboxes the sides.");
assert(reactionPreviewFit(0, 640, 720, 1280) === null, "An unmeasured frame has no scale.");

const header = new Uint8Array(16);
header.set([0, 0, 0, 0], 0);
header.set([102, 116, 121, 112], 4);
assert(isProbablyMp4(header), "An ftyp header should be recognized as MP4.");
assert(!isProbablyMp4(new Uint8Array([1, 2, 3])), "A short buffer is not an MP4.");

assert(refundDecision({ hasCharge: true, hasRefund: false }) === "refund", "A charged failure should be refunded.");
assert(refundDecision({ hasCharge: true, hasRefund: true }) === "skip", "A second refund must be skipped.");
assert(refundDecision({ hasCharge: false, hasRefund: false }) === "skip", "A job that was never charged is not refunded.");

console.log("reaction export checks passed");
