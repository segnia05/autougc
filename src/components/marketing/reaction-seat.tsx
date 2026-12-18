"use client";

import { useRef } from "react";

export function ReactionSeat({
  image,
  videoUrl,
  title,
  className,
  play = "small",
  priority = false,
}: {
  image: string;
  videoUrl?: string | null;
  title: string;
  className?: string;
  play?: "small" | "large" | "none";
  priority?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);

  function playVideo() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    void video.current?.play();
  }

  function stopVideo() {
    if (!video.current) return;
    video.current.pause();
    video.current.currentTime = 0;
  }

  const placed = className?.includes("absolute");
  return (
    <div className={`${placed ? "" : "relative"} overflow-hidden ${className ?? ""}`} onMouseEnter={playVideo} onMouseLeave={stopVideo}>
      {videoUrl ? (
        <video
          ref={video}
          src={videoUrl}
          poster={image}
          muted
          playsInline
          loop
          preload={priority ? "metadata" : "none"}
          fetchPriority={priority ? "high" : "low"}
          className="h-full w-full object-cover"
          aria-label={title}
        />
      ) : (
        <img src={image} alt={title} width={230} height={340} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "low"} decoding="async" className="h-full w-full object-cover" />
      )}
      {play === "large" ? (
        <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#E7B66F] text-[#1A1408] shadow-lg">
          <svg className="ml-1 h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        </span>
      ) : null}
      {play === "small" ? (
        <span className="absolute bottom-2.5 left-2.5 grid h-7 w-7 place-items-center rounded-full bg-black/55 text-white">
          <svg className="ml-0.5 h-3 w-3" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        </span>
      ) : null}
    </div>
  );
}
