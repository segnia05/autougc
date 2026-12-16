/**
 * Properties Panel
 * 
 * Right panel for editing selected text layer properties.
 * Text content, font, size, color, alignment, position, etc.
 */

"use client";

import { Input } from "@/components/ui/Input";

export interface TextStyle {
  fontSize: number;
  fontFamily: "sans" | "serif" | "mono" | "display";
  weight: "regular" | "semibold" | "bold";
  color: string;
  align: "left" | "center" | "right";
  italic: boolean;
  background: string | null;
  shadow: boolean;
  shadowColor: string;
}

interface PropertiesPanelProps {
  selectedLayer: {
    id: string;
    content: string;
    style: TextStyle;
    position?: { x: number; y: number };
    size?: { width: number; height: number };
  } | null;
  onUpdateContent: (content: string) => void;
  onUpdateStyle: (patch: Partial<TextStyle>) => void;
}

export function PropertiesPanel({
  selectedLayer,
  onUpdateContent,
  onUpdateStyle,
}: PropertiesPanelProps) {
  if (!selectedLayer) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-studio-elevated">
          <svg
            className="h-8 w-8 text-studio-text-tertiary"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            />
          </svg>
        </div>
        <p className="text-small text-studio-text-secondary">
          No layer selected
        </p>
        <p className="mt-1 text-caption text-studio-text-tertiary">
          Select a layer to edit its properties
        </p>
      </div>
    );
  }

  const style = selectedLayer.style;

  return (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Text content */}
        <div>
          <h3 className="text-small font-semibold text-studio-text-primary mb-3">
            Text Content
          </h3>
          <textarea
            value={selectedLayer.content}
            onChange={(e) => onUpdateContent(e.target.value)}
            rows={4}
            placeholder="Enter your text..."
            className="w-full rounded-control border border-studio-border bg-studio-background px-3 py-2 text-small text-studio-text-primary placeholder:text-studio-text-tertiary focus:outline-none focus:ring-2 focus:ring-studio-accent focus:border-transparent resize-none"
          />
          <p className="mt-2 text-caption text-studio-text-tertiary">
            {selectedLayer.content.length} characters
          </p>
        </div>

        {/* Font family */}
        <div>
          <h3 className="text-small font-semibold text-studio-text-primary mb-3">
            Font Family
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {(["sans", "serif", "mono", "display"] as const).map((family) => (
              <button
                key={family}
                type="button"
                onClick={() => onUpdateStyle({ fontFamily: family })}
                className={`h-10 rounded-control text-caption font-medium capitalize transition-base ${
                  style.fontFamily === family
                    ? "bg-studio-accent text-white"
                    : "bg-studio-elevated text-studio-text-secondary hover:bg-studio-panel hover:text-studio-text-primary"
                }`}
              >
                {family}
              </button>
            ))}
          </div>
        </div>

        {/* Font size */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-small font-semibold text-studio-text-primary">
              Font Size
            </h3>
            <span className="text-caption text-studio-text-secondary">
              {style.fontSize}px
            </span>
          </div>
          <input
            type="range"
            min={24}
            max={160}
            step={2}
            value={style.fontSize}
            onChange={(e) => onUpdateStyle({ fontSize: Number(e.target.value) })}
            className="w-full h-2 rounded-full bg-studio-elevated appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-studio-accent"
          />
        </div>

        {/* Font weight */}
        <div>
          <h3 className="text-small font-semibold text-studio-text-primary mb-3">
            Font Weight
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(["regular", "semibold", "bold"] as const).map((weight) => (
              <button
                key={weight}
                type="button"
                onClick={() => onUpdateStyle({ weight })}
                className={`h-10 rounded-control text-caption capitalize transition-base ${
                  style.weight === weight
                    ? "bg-studio-accent text-white"
                    : "bg-studio-elevated text-studio-text-secondary hover:bg-studio-panel hover:text-studio-text-primary"
                }`}
              >
                {weight}
              </button>
            ))}
          </div>
        </div>

        {/* Text alignment */}
        <div>
          <h3 className="text-small font-semibold text-studio-text-primary mb-3">
            Alignment
          </h3>
          <div className="grid grid-cols-3 gap-2">
            {(["left", "center", "right"] as const).map((align) => (
              <button
                key={align}
                type="button"
                onClick={() => onUpdateStyle({ align })}
                className={`h-10 rounded-control text-caption capitalize transition-base ${
                  style.align === align
                    ? "bg-studio-accent text-white"
                    : "bg-studio-elevated text-studio-text-secondary hover:bg-studio-panel hover:text-studio-text-primary"
                }`}
              >
                {align === "left" && (
                  <svg className="h-4 w-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h10M4 18h16" />
                  </svg>
                )}
                {align === "center" && (
                  <svg className="h-4 w-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
                {align === "right" && (
                  <svg className="h-4 w-4 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M10 12h10M4 18h16" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Colors */}
        <div>
          <h3 className="text-small font-semibold text-studio-text-primary mb-3">
            Colors
          </h3>
          <div className="space-y-3">
            {/* Text color */}
            <div className="flex items-center justify-between p-3 rounded-control bg-studio-elevated">
              <span className="text-small text-studio-text-secondary">
                Text Color
              </span>
              <input
                type="color"
                value={style.color}
                onChange={(e) => onUpdateStyle({ color: e.target.value })}
                className="h-8 w-16 rounded border border-studio-border bg-transparent cursor-pointer"
                aria-label="Text color"
              />
            </div>

            {/* Background color */}
            <div className="flex items-center justify-between p-3 rounded-control bg-studio-elevated">
              <span className="text-small text-studio-text-secondary">
                Background
              </span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={style.background || "#000000"}
                  onChange={(e) => onUpdateStyle({ background: e.target.value })}
                  disabled={!style.background}
                  className="h-8 w-16 rounded border border-studio-border bg-transparent cursor-pointer disabled:opacity-40"
                  aria-label="Background color"
                />
                <button
                  type="button"
                  onClick={() => onUpdateStyle({ background: style.background ? null : "#000000" })}
                  className="text-caption text-studio-accent hover:underline"
                >
                  {style.background ? "Remove" : "Add"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Shadow */}
        <div>
          <h3 className="text-small font-semibold text-studio-text-primary mb-3">
            Shadow
          </h3>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={style.shadow}
                onChange={(e) => onUpdateStyle({ shadow: e.target.checked })}
                className="h-4 w-4 rounded border-studio-border bg-studio-background text-studio-accent focus:ring-2 focus:ring-studio-accent focus:ring-offset-0"
              />
              <span className="text-small text-studio-text-secondary">
                Enable shadow
              </span>
            </label>

            {style.shadow && (
              <div className="flex items-center justify-between p-3 rounded-control bg-studio-elevated">
                <span className="text-small text-studio-text-secondary">
                  Shadow Color
                </span>
                <input
                  type="color"
                  value={style.shadowColor}
                  onChange={(e) => onUpdateStyle({ shadowColor: e.target.value })}
                  className="h-8 w-16 rounded border border-studio-border bg-transparent cursor-pointer"
                  aria-label="Shadow color"
                />
              </div>
            )}
          </div>
        </div>

        {/* Italic */}
        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={style.italic}
              onChange={(e) => onUpdateStyle({ italic: e.target.checked })}
              className="h-4 w-4 rounded border-studio-border bg-studio-background text-studio-accent focus:ring-2 focus:ring-studio-accent focus:ring-offset-0"
            />
            <span className="text-small text-studio-text-secondary">
              Italic
            </span>
          </label>
        </div>

        {/* Position info (read-only for now) */}
        {selectedLayer.position && (
          <div>
            <h3 className="text-small font-semibold text-studio-text-primary mb-2">
              Position
            </h3>
            <p className="text-caption text-studio-text-tertiary">
              Drag the text on the canvas to reposition
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2 text-caption">
              <div className="p-2 rounded bg-studio-elevated text-studio-text-secondary">
                X: {Math.round(selectedLayer.position.x * 100)}%
              </div>
              <div className="p-2 rounded bg-studio-elevated text-studio-text-secondary">
                Y: {Math.round(selectedLayer.position.y * 100)}%
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
