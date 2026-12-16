/**
 * Studio Layout
 * 
 * Dark workspace shell for video editing.
 * Multi-panel layout: layers (left), canvas (center), properties (right).
 * Mobile: stacked with bottom sheets.
 */

"use client";

import { ReactNode } from "react";

interface StudioLayoutProps {
  topBar: ReactNode;
  layersPanel: ReactNode;
  canvas: ReactNode;
  propertiesPanel: ReactNode;
  timeline?: ReactNode;
}

export function StudioLayout({
  topBar,
  layersPanel,
  canvas,
  propertiesPanel,
  timeline,
}: StudioLayoutProps) {
  return (
    <div className="studio-theme min-h-screen flex flex-col">
      {/* Top toolbar */}
      <header className="flex-shrink-0 border-b border-studio-border">
        {topBar}
      </header>

      {/* Main workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel: Layers (desktop only) */}
        <aside className="hidden lg:flex w-64 flex-col border-r border-studio-border studio-panel overflow-y-auto">
          {layersPanel}
        </aside>

        {/* Center: Canvas */}
        <main className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-auto">
            {canvas}
          </div>

          {/* Timeline (if provided) */}
          {timeline && (
            <div className="flex-shrink-0 border-t border-studio-border studio-timeline">
              {timeline}
            </div>
          )}
        </main>

        {/* Right panel: Properties (desktop only) */}
        <aside className="hidden lg:flex w-80 flex-col border-l border-studio-border studio-panel overflow-y-auto">
          {propertiesPanel}
        </aside>
      </div>

      {/* Mobile: Bottom sheets for layers and properties */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30">
        <div className="border-t border-studio-border studio-panel max-h-[50vh] overflow-y-auto">
          <div className="p-4">
            <div className="mb-4">
              <h3 className="text-small font-semibold text-studio-text-primary mb-2">
                Layers
              </h3>
              {layersPanel}
            </div>
            <div>
              <h3 className="text-small font-semibold text-studio-text-primary mb-2">
                Properties
              </h3>
              {propertiesPanel}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
