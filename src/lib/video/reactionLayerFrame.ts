export const REACTION_FPS = 30;
export const REACTION_SLIDE_PX = 24;

export function reactionTimeMs(frame: number, fps = REACTION_FPS): number {
  return (frame / fps) * 1000;
}

export function cueVisible(startMs: number, endMs: number, timeMs: number): boolean {
  return timeMs >= startMs && timeMs < endMs;
}

export function reactionMotionNumbers(animation: string | undefined, elapsedMs: number): { opacity: number; scale: number; shiftY: number } {
  const t = Math.max(0, elapsedMs);
  if (animation === "fade") return { opacity: Math.min(1, t / 400), scale: 1, shiftY: 0 };
  if (animation === "pop") return { opacity: 1, scale: t < 280 ? 0.6 + (0.4 * t) / 280 : 1, shiftY: 0 };
  if (animation === "slide_up") return { opacity: 1, scale: 1, shiftY: t < 400 ? REACTION_SLIDE_PX * (1 - t / 400) : 0 };
  return { opacity: 1, scale: 1, shiftY: 0 };
}

export function visibleCueIds(
  cues: Array<{ id: string; startMs: number; endMs: number }>,
  frame: number,
  fps = REACTION_FPS,
): string[] {
  const timeMs = reactionTimeMs(frame, fps);
  return cues.filter((cue) => cueVisible(cue.startMs, cue.endMs, timeMs)).map((cue) => cue.id);
}
