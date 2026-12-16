import { cueVisible, reactionMotionNumbers, reactionTimeMs, visibleCueIds } from "../src/lib/video/reactionLayerFrame";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const layers = [
  { id: "first", startMs: 0, endMs: 1000 },
  { id: "second", startMs: 1000, endMs: 2000 },
];

assert(visibleCueIds(layers, 15).join() === "first", "frame 15 shows the first layer");
assert(visibleCueIds(layers, 30).join() === "second", "frame 30 starts the second layer");
assert(visibleCueIds(layers, 45).join() === "second", "frame 45 still shows the second layer");
assert(!cueVisible(0, 1000, reactionTimeMs(30)), "the first layer has ended at one second");
assert(cueVisible(1000, 2000, reactionTimeMs(30)), "the second layer is visible at one second");

const fadeStart = reactionMotionNumbers("fade", 0);
const fadeDone = reactionMotionNumbers("fade", 400);
assert(fadeStart.opacity === 0, "fade starts transparent");
assert(fadeDone.opacity === 1, "fade is opaque at 400ms");
assert(reactionMotionNumbers("pop", 0).scale === 0.6, "pop starts smaller");
assert(reactionMotionNumbers("pop", 280).scale === 1, "pop settles");
assert(reactionMotionNumbers("slide_up", 0).shiftY === 24, "slide up starts below the resting position");
assert(reactionMotionNumbers("slide_up", 400).shiftY === 0, "slide up rests after 400ms");

console.log("studio layer frame checks passed");
