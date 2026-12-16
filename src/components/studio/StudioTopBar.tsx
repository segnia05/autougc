/**
 * Studio Top Bar
 * 
 * Top toolbar for Studio with project name, save status, undo/redo, and export.
 */

"use client";

import Link from "next/link";
import { Button } from "@/components/ui/Button";

export type SaveStatus = "saved" | "saving" | "unsaved" | "error";

interface StudioTopBarProps {
  projectTitle?: string;
  saveStatus: SaveStatus;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onExport: () => void;
  exporting?: boolean;
}

const saveStatusConfig: Record<SaveStatus, { label: string; color: string }> = {
  saved: { label: "Saved", color: "text-success" },
  saving: { label: "Saving...", color: "text-studio-text-secondary" },
  unsaved: { label: "Unsaved changes", color: "text-warning" },
  error: { label: "Save failed", color: "text-error" },
};

export function StudioTopBar({
  projectTitle = "Untitled Project",
  saveStatus,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onExport,
  exporting,
}: StudioTopBarProps) {
  const statusConfig = saveStatusConfig[saveStatus];

  return (
    <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
      {/* Left: Back + Project name + Save status */}
      <div className="flex items-center gap-4 min-w-0">
        <Link
          href="/projects"
          className="flex-shrink-0 rounded-button p-2 text-studio-text-secondary hover:bg-studio-elevated hover:text-studio-text-primary transition-base"
          aria-label="Back to projects"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>

        <div className="min-w-0">
          <h1 className="text-body font-semibold text-studio-text-primary truncate">
            {projectTitle}
          </h1>
          <p className={`text-caption ${statusConfig.color}`}>
            {statusConfig.label}
          </p>
        </div>
      </div>

      {/* Center: Undo/Redo (desktop only) */}
      <div className="hidden md:flex items-center gap-2">
        <Button
          variant="studio-secondary"
          size="sm"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          Undo
        </Button>
        <Button
          variant="studio-secondary"
          size="sm"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10h-10a8 8 0 00-8 8v2m18-10l-6 6m6-6l-6-6" />
          </svg>
          Redo
        </Button>
      </div>

      {/* Right: Preview + Export */}
      <div className="flex items-center gap-2">
        <Button
          variant="studio-secondary"
          size="md"
          className="hidden sm:inline-flex"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Preview
        </Button>

        <Button
          variant="studio-primary"
          size="md"
          onClick={onExport}
          loading={exporting}
        >
          Export
        </Button>
      </div>
    </div>
  );
}
