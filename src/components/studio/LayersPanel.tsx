/**
 * Layers Panel
 * 
 * Left panel for managing text layers.
 * Shows list of layers with select, rename, reorder, duplicate, delete.
 */

"use client";

import { Button } from "@/components/ui/Button";

export interface TextLayer {
  id: string;
  content: string;
  startMs?: number;
  endMs?: number;
}

interface LayersPanelProps {
  layers: TextLayer[];
  selectedLayerId: string | null;
  onSelectLayer: (id: string) => void;
  onAddLayer: () => void;
  onDuplicateLayer: (id: string) => void;
  onDeleteLayer: (id: string) => void;
}

export function LayersPanel({
  layers,
  selectedLayerId,
  onSelectLayer,
  onAddLayer,
  onDuplicateLayer,
  onDeleteLayer,
}: LayersPanelProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-studio-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-small font-semibold text-studio-text-primary">
            Layers
          </h2>
          <span className="text-caption text-studio-text-tertiary">
            {layers.length}
          </span>
        </div>

        <Button
          variant="studio-primary"
          size="sm"
          fullWidth
          onClick={onAddLayer}
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Text Layer
        </Button>
      </div>

      {/* Layer list */}
      <div className="flex-1 overflow-y-auto p-2">
        {layers.length === 0 ? (
          <div className="p-6 text-center">
            <div className="mb-3 flex justify-center">
              <svg
                className="h-12 w-12 text-studio-text-tertiary"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-small text-studio-text-secondary">
              No layers yet
            </p>
            <p className="mt-1 text-caption text-studio-text-tertiary">
              Add a text layer to start customizing
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {layers.map((layer, index) => {
              const isSelected = layer.id === selectedLayerId;
              return (
                <div
                  key={layer.id}
                  className={`group rounded-control border transition-base cursor-pointer ${
                    isSelected
                      ? "bg-studio-elevated border-studio-accent"
                      : "bg-studio-panel border-studio-border hover:border-studio-accent/50"
                  }`}
                  onClick={() => onSelectLayer(layer.id)}
                >
                  <div className="p-3">
                    {/* Layer header */}
                    <div className="flex items-center gap-2 mb-2">
                      <svg
                        className="h-4 w-4 flex-shrink-0 text-studio-text-secondary"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <span className="flex-1 text-caption font-medium text-studio-text-secondary">
                        Layer {layers.length - index}
                      </span>
                    </div>

                    {/* Layer content preview */}
                    <p className="text-small text-studio-text-primary line-clamp-2 mb-3">
                      {layer.content || "(Empty layer)"}
                    </p>

                    {/* Layer actions */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDuplicateLayer(layer.id);
                        }}
                        className="flex-1 h-7 rounded px-2 text-caption text-studio-text-secondary hover:bg-studio-background hover:text-studio-text-primary transition-base"
                        aria-label="Duplicate layer"
                      >
                        <svg className="h-3.5 w-3.5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteLayer(layer.id);
                        }}
                        className="flex-1 h-7 rounded px-2 text-caption text-studio-text-secondary hover:bg-error hover:text-white transition-base"
                        aria-label="Delete layer"
                      >
                        <svg className="h-3.5 w-3.5 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
