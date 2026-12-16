"use client";

import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import {
  ReactionComposition,
  reactionFrameCount,
  reactionTextCss,
  type ReactionCompositionProps,
} from "@/remotion/compositions/ReactionComposition";
import { reactionPreviewFit, type ReactionPreviewFit } from "@/lib/video/reactionPreviewFit";
import { cueVisible, reactionMotionNumbers, reactionTimeMs } from "@/lib/video/reactionLayerFrame";

type TextItem = ReactionCompositionProps["elements"][number];
type CaptionItem = NonNullable<ReactionCompositionProps["captions"]>[number];

export function ReactionPreview({
  videoUrl,
  durationMs,
  width,
  height,
  elements,
  captions = [],
  selectedId,
  onSelect,
  onMove,
  onResize,
  onGestureStart,
  onGestureEnd,
}: {
  videoUrl: string;
  durationMs: number;
  width: number;
  height: number;
  elements: ReactionCompositionProps["elements"];
  captions?: ReactionCompositionProps["captions"];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, width: number, height: number) => void;
  onGestureStart?: () => void;
  onGestureEnd?: () => void;
}) {
  const frameRef = useRef<HTMLDivElement>(null);
  const fitRef = useRef<ReactionPreviewFit | null>(null);
  const playerRef = useRef<PlayerRef>(null);
  const [fit, setFit] = useState<ReactionPreviewFit | null>(null);
  const [frame, setFrame] = useState(0);
  const frames = reactionFrameCount(durationMs);
  const compositionWidth = width || 1080;
  const compositionHeight = height || 1920;
  const timeMs = reactionTimeMs(frame);

  useEffect(() => {
    const frameNode = frameRef.current;
    if (!frameNode) return;
    const measure = () => {
      const next = reactionPreviewFit(frameNode.clientWidth, frameNode.clientHeight, compositionWidth, compositionHeight);
      fitRef.current = next;
      setFit(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frameNode);
    return () => observer.disconnect();
  }, [compositionWidth, compositionHeight, videoUrl]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrame = (event: { detail: { frame: number } }) => setFrame(event.detail.frame);
    player.addEventListener("frameupdate", onFrame);
    player.addEventListener("seeked", onFrame);
    return () => {
      player.removeEventListener("frameupdate", onFrame);
      player.removeEventListener("seeked", onFrame);
    };
  }, [videoUrl, frames]);

  if (!videoUrl || !frames) {
    return <p className="p-4 text-sm text-white">The reaction video is not available.</p>;
  }

  function drag(event: React.PointerEvent<HTMLDivElement>, id: string) {
    if (!onMove || !frameRef.current) return;
    const currentFit = fitRef.current;
    if (!currentFit || currentFit.width <= 0 || currentFit.height <= 0) return;
    event.preventDefault();
    event.stopPropagation();
    onSelect?.(id);
    onGestureStart?.();
    const bounds = frameRef.current.getBoundingClientRect();
    const place = (ev: PointerEvent) => {
      const x = Math.min(0.94, Math.max(0.06, (ev.clientX - bounds.left - currentFit.offsetX) / currentFit.width));
      const y = Math.min(0.94, Math.max(0.06, (ev.clientY - bounds.top - currentFit.offsetY) / currentFit.height));
      onMove?.(id, x, y);
    };
    place(event.nativeEvent);
    const move = (ev: PointerEvent) => place(ev);
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      onGestureEnd?.();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  function resize(event: React.PointerEvent<HTMLSpanElement>, item: TextItem) {
    if (!onResize || !fitRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    onSelect?.(item.id);
    onGestureStart?.();
    const currentFit = fitRef.current;
    const originX = event.clientX;
    const originY = event.clientY;
    const originW = item.size?.width ?? 0.7;
    const originH = item.size?.height ?? 0.12;
    const move = (ev: PointerEvent) => {
      const widthRatio = Math.min(1, Math.max(0.05, originW + (ev.clientX - originX) / currentFit.width));
      const heightRatio = Math.min(1, Math.max(0.02, originH + (ev.clientY - originY) / currentFit.height));
      onResize?.(item.id, widthRatio, heightRatio);
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      onGestureEnd?.();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
  }

  function textStyle(item: { style: TextItem["style"]; size?: TextItem["size"]; animation?: TextItem["animation"]; startMs: number }, currentFit: ReactionPreviewFit) {
    const look = reactionTextCss(item.style);
    const motion = reactionMotionNumbers(item.animation, timeMs - item.startMs);
    const shadow = item.style.shadow === false ? "none" : `0 ${3 * currentFit.scale}px ${16 * currentFit.scale}px ${item.style.shadowColor || "#000000"}`;
    return {
      look,
      style: {
        ...look,
        fontSize: Number(look.fontSize) * currentFit.scale,
        textShadow: shadow,
        borderRadius: item.style.background ? 10 * currentFit.scale : 0,
        width: item.size ? currentFit.width * item.size.width : undefined,
        maxWidth: item.size ? currentFit.width * item.size.width : currentFit.width * 0.86,
        opacity: motion.opacity,
        transform: `translate(-50%, calc(-50% + ${motion.shiftY * currentFit.scale}px)) scale(${motion.scale})`,
      },
    };
  }

  return (
    <div ref={frameRef} className="relative h-full w-full">
      <Player
        ref={playerRef}
        component={ReactionComposition}
        inputProps={{ videoUrl, elements, captions, silent: true, showText: false }}
        durationInFrames={frames}
        compositionWidth={compositionWidth}
        compositionHeight={compositionHeight}
        fps={30}
        acknowledgeRemotionLicense
        style={{ width: "100%", height: "100%" }}
        controls
      />
      {fit
        ? elements.filter((element) => cueVisible(element.startMs, element.endMs, timeMs)).map((element) => {
            const painted = textStyle(element, fit);
            const selected = element.id === selectedId;
            return (
              <div
                key={element.id}
                role="button"
                tabIndex={0}
                onPointerDown={(event) => drag(event, element.id)}
                className="absolute text-left"
                style={{
                  left: fit.offsetX + element.position.x * fit.width,
                  top: fit.offsetY + element.position.y * fit.height,
                  zIndex: 2,
                  cursor: "grab",
                  userSelect: "none",
                  touchAction: "none",
                  outline: selected ? "1.5px solid #6D5CE7" : "none",
                  ...painted.style,
                }}
              >
                {element.content}
                {selected ? (
                  <span
                    role="presentation"
                    onPointerDown={(event) => resize(event, element)}
                    className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-sm bg-[#6D5CE7]"
                  />
                ) : null}
              </div>
            );
          })
        : null}
      {fit
        ? (captions ?? []).filter((caption) => cueVisible(caption.startMs, caption.endMs, timeMs)).map((caption) => {
            const position = caption.position ?? { x: 0.5, y: 0.82 };
            const painted = textStyle(caption as CaptionItem & { animation?: TextItem["animation"]; size?: TextItem["size"] }, fit);
            return (
              <p
                key={caption.id}
                className="pointer-events-none absolute m-0"
                style={{
                  left: fit.offsetX + position.x * fit.width,
                  top: fit.offsetY + position.y * fit.height,
                  zIndex: 1,
                  ...painted.style,
                }}
              >
                {caption.text}
              </p>
            );
          })
        : null}
    </div>
  );
}
