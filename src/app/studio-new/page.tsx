/**
 * Studio Page (New UI)
 * 
 * Complete Studio rebuild with dark workspace theme and new design system.
 * This is a demonstration of the new Studio UI components.
 * Full integration with existing ReactionWorkspace logic pending.
 */

"use client";

import { useState } from "react";
import { StudioLayout } from "@/components/studio/StudioLayout";
import { StudioTopBar, type SaveStatus } from "@/components/studio/StudioTopBar";
import { LayersPanel, type TextLayer } from "@/components/studio/LayersPanel";
import { PropertiesPanel, type TextStyle } from "@/components/studio/PropertiesPanel";
import { StudioCanvas } from "@/components/studio/StudioCanvas";

// Demo data
const demoLayers: TextLayer[] = [
  {
    id: "layer-1",
    content: "Find your reaction. Make it yours.",
    startMs: 0,
    endMs: 5000,
  },
];

const defaultStyle: TextStyle = {
  fontSize: 72,
  fontFamily: "sans",
  weight: "bold",
  color: "#FFFFFF",
  align: "center",
  italic: false,
  background: null,
  shadow: true,
  shadowColor: "#000000",
};

export default function StudioNewPage() {
  const [layers, setLayers] = useState<TextLayer[]>(demoLayers);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>("layer-1");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("saved");
  const [canUndo] = useState(false);
  const [canRedo] = useState(false);
  const [layerStyles] = useState<Record<string, TextStyle>>({
    "layer-1": defaultStyle,
  });

  const selectedLayer = layers.find((l) => l.id === selectedLayerId);
  const selectedStyle = selectedLayerId ? layerStyles[selectedLayerId] || defaultStyle : defaultStyle;

  const handleAddLayer = () => {
    const newLayer: TextLayer = {
      id: `layer-${Date.now()}`,
      content: "",
      startMs: 0,
      endMs: 5000,
    };
    setLayers([...layers, newLayer]);
    setSelectedLayerId(newLayer.id);
    setSaveStatus("unsaved");
  };

  const handleDuplicateLayer = (id: string) => {
    const layerToDupe = layers.find((l) => l.id === id);
    if (!layerToDupe) return;

    const newLayer: TextLayer = {
      ...layerToDupe,
      id: `layer-${Date.now()}`,
      content: `${layerToDupe.content} (Copy)`,
    };
    setLayers([...layers, newLayer]);
    setSelectedLayerId(newLayer.id);
    setSaveStatus("unsaved");
  };

  const handleDeleteLayer = (id: string) => {
    if (layers.length === 1) {
      // Don't delete the last layer
      return;
    }
    const filtered = layers.filter((l) => l.id !== id);
    setLayers(filtered);
    if (selectedLayerId === id) {
      setSelectedLayerId(filtered[0]?.id || null);
    }
    setSaveStatus("unsaved");
  };

  const handleUpdateContent = (content: string) => {
    if (!selectedLayerId) return;
    setLayers(
      layers.map((l) =>
        l.id === selectedLayerId ? { ...l, content } : l
      )
    );
    setSaveStatus("unsaved");
  };

  const handleUpdateStyle = (patch: Partial<TextStyle>) => {
    // In real implementation, update layerStyles and save
    console.log("Update style:", patch);
    setSaveStatus("unsaved");
  };

  const handleUndo = () => {
    console.log("Undo");
  };

  const handleRedo = () => {
    console.log("Redo");
  };

  const handleExport = () => {
    console.log("Export");
  };

  const topBar = (
    <StudioTopBar
      projectTitle="New Studio Demo"
      saveStatus={saveStatus}
      canUndo={canUndo}
      canRedo={canRedo}
      onUndo={handleUndo}
      onRedo={handleRedo}
      onExport={handleExport}
    />
  );

  const layersPanel = (
    <LayersPanel
      layers={layers}
      selectedLayerId={selectedLayerId}
      onSelectLayer={setSelectedLayerId}
      onAddLayer={handleAddLayer}
      onDuplicateLayer={handleDuplicateLayer}
      onDeleteLayer={handleDeleteLayer}
    />
  );

  const propertiesPanel = (
    <PropertiesPanel
      selectedLayer={
        selectedLayer
          ? {
              ...selectedLayer,
              style: selectedStyle,
              position: { x: 0.5, y: 0.42 },
            }
          : null
      }
      onUpdateContent={handleUpdateContent}
      onUpdateStyle={handleUpdateStyle}
    />
  );

  const canvas = (
    <StudioCanvas aspectRatio="9/16">
      {/* Video preview placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-studio-background to-studio-panel flex items-center justify-center">
        <div className="text-center">
          <div className="mb-4 flex justify-center">
            <svg
              className="h-20 w-20 text-studio-text-tertiary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <p className="text-small text-studio-text-secondary">
            Video preview placeholder
          </p>
          <p className="mt-2 text-caption text-studio-text-tertiary max-w-xs">
            Full integration with existing ReactionPreview component pending
          </p>
        </div>
      </div>

      {/* Text overlays would render here */}
      {selectedLayer && (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div
            className="text-center"
            style={{
              fontSize: `${selectedStyle.fontSize / 4}px`,
              color: selectedStyle.color,
              fontWeight: selectedStyle.weight === "bold" ? 700 : selectedStyle.weight === "semibold" ? 600 : 400,
              fontStyle: selectedStyle.italic ? "italic" : "normal",
              textAlign: selectedStyle.align,
              backgroundColor: selectedStyle.background || "transparent",
              padding: selectedStyle.background ? "0.5em" : 0,
              textShadow: selectedStyle.shadow ? `2px 2px 4px ${selectedStyle.shadowColor}` : "none",
            }}
          >
            {selectedLayer.content || "(Empty layer)"}
          </div>
        </div>
      )}
    </StudioCanvas>
  );

  return <StudioLayout topBar={topBar} layersPanel={layersPanel} canvas={canvas} propertiesPanel={propertiesPanel} />;
}
