export type ReactionPreviewFit = {
  scale: number;
  offsetX: number;
  offsetY: number;
  width: number;
  height: number;
};

export function reactionPreviewFit(
  frameWidth: number,
  frameHeight: number,
  compositionWidth: number,
  compositionHeight: number,
): ReactionPreviewFit | null {
  if (frameWidth <= 0 || frameHeight <= 0 || compositionWidth <= 0 || compositionHeight <= 0) return null;
  const scale = Math.min(frameWidth / compositionWidth, frameHeight / compositionHeight);
  if (!Number.isFinite(scale) || scale <= 0) return null;
  const width = compositionWidth * scale;
  const height = compositionHeight * scale;
  return {
    scale,
    width,
    height,
    offsetX: (frameWidth - width) / 2,
    offsetY: (frameHeight - height) / 2,
  };
}
