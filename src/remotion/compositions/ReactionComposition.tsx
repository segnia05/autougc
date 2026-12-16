import React from "react";
import { AbsoluteFill, OffthreadVideo, useCurrentFrame, useVideoConfig } from "remotion";
import type { ProjectDocument } from "@/lib/library/projectDocument";
import { cueVisible, reactionMotionNumbers, reactionTimeMs } from "@/lib/video/reactionLayerFrame";

export type ReactionTextElement = ProjectDocument["elements"][number];

export type ReactionCompositionProps = {
  videoUrl: string;
  elements: ReactionTextElement[];
  captions?: ProjectDocument["captions"];
  silent: true;
  showText?: boolean;
};

export function reactionMotion(animation: ReactionTextElement["animation"], elapsedMs: number): React.CSSProperties {
  const motion = reactionMotionNumbers(animation, elapsedMs);
  return {
    opacity: motion.opacity,
    transform: `translate(-50%, calc(-50% + ${motion.shiftY}px)) scale(${motion.scale})`,
  };
}

export const REACTION_FPS = 30;
export const MAX_REACTION_DURATION_MS = 60_000;

export function reactionFrameCount(durationMs: number): number | null {
  if (!Number.isInteger(durationMs) || durationMs <= 0 || durationMs > MAX_REACTION_DURATION_MS) {
    return null;
  }
  return Math.max(1, Math.round((durationMs / 1000) * REACTION_FPS));
}

function fontWeight(weight: ReactionTextElement["style"]["weight"]): number {
  if (weight === "regular") return 400;
  if (weight === "semibold") return 600;
  return 700;
}

function fontFamily(family: ReactionTextElement["style"]["fontFamily"]): string {
  if (family === "serif") return "Georgia, 'Times New Roman', serif";
  if (family === "mono") return "'Courier New', monospace";
  if (family === "display") return "Impact, Haettenschweiler, sans-serif";
  return "Arial, Helvetica, sans-serif";
}

export function reactionTextCss(style: ReactionTextElement["style"]): React.CSSProperties {
  const shadow = style.shadow === false ? "none" : `0 3px 16px ${style.shadowColor || "#000000"}`;
  return {
    color: style.color,
    fontSize: style.fontSize,
    fontWeight: fontWeight(style.weight),
    fontFamily: fontFamily(style.fontFamily),
    fontStyle: style.italic ? "italic" : "normal",
    textAlign: style.align,
    lineHeight: 1.05,
    letterSpacing: "-0.03em",
    background: style.background || "transparent",
    padding: style.background ? "0.12em 0.35em" : 0,
    borderRadius: style.background ? 10 : 0,
    textShadow: shadow,
    whiteSpace: "pre-wrap",
    maxWidth: "86%",
  };
}

function visibleText(
  item: { id: string; startMs: number; endMs: number; position?: { x: number; y: number }; style: ReactionTextElement["style"]; animation?: ReactionTextElement["animation"]; size?: ReactionTextElement["size"] },
  text: string,
  timeMs: number,
  fallbackY: number,
) {
  if (!cueVisible(item.startMs, item.endMs, timeMs)) return null;
  const position = item.position ?? { x: 0.5, y: fallbackY };
  return (
    <div
      key={item.id}
      style={{
        position: "absolute",
        left: `${position.x * 100}%`,
        top: `${position.y * 100}%`,
        width: item.size ? `${item.size.width * 100}%` : undefined,
        ...reactionTextCss(item.style),
        ...reactionMotion(item.animation, timeMs - item.startMs),
      }}
    >
      {text}
    </div>
  );
}

export const ReactionComposition: React.FC<ReactionCompositionProps> = ({ videoUrl, elements, captions = [], showText = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = reactionTimeMs(frame, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {videoUrl ? <OffthreadVideo src={videoUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : null}
      {showText ? elements.map((element) => visibleText(element, element.content, timeMs, 0.42)) : null}
      {showText ? (captions ?? []).map((caption) => visibleText(caption, caption.text, timeMs, 0.82)) : null}
    </AbsoluteFill>
  );
};

export const DEFAULT_REACTION_PROPS: ReactionCompositionProps = {
  videoUrl: "",
  elements: [],
  silent: true,
};
