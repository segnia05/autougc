/**
 * Studio Canvas
 * 
 * Center canvas area for video preview with text overlays.
 * Shows the composition with draggable/resizable text layers.
 */

"use client";

import { ReactNode } from "react";

interface StudioCanvasProps {
  children: ReactNode;
  aspectRatio?: string;
}

export function StudioCanvas({ children, aspectRatio = "9/16" }: StudioCanvasProps) {
  return (
    <div className="flex items-center justify-center min-h-full p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-sm">
        {/* Canvas container with aspect ratio */}
        <div
          className="relative w-full overflow-hidden rounded-card-lg bg-studio-timeline shadow-studio border border-studio-border"
          style={{ aspectRatio }}
        >
          {children}
        </div>

        {/* Canvas info */}
        <div className="mt-4 flex items-center justify-center gap-4 text-caption text-studio-text-tertiary">
          <div className="flex items-center gap-2">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
            </svg>
            <span>Drag to reposition</span>
          </div>
          <div className="flex items-center gap-2">
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
            </svg>
            <span>Resize handles</span>
          </div>
        </div>
      </div>
    </div>
  );
}
