/**
 * Video Preview Modal
 * 
 * Full-screen modal for previewing a reaction video before customizing.
 * Shows video player, metadata, and customize/close actions.
 */

"use client";

import { useEffect, useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export interface VideoPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoId: string;
  videoData?: {
    title: string;
    description?: string;
    durationMs?: number;
    category?: string;
    emotion?: string;
    available: boolean;
    lockLabel?: string | null;
  };
  onCustomize?: () => void;
}

export function VideoPreviewModal({
  isOpen,
  onClose,
  videoId,
  videoData,
  onCustomize,
}: VideoPreviewModalProps) {
  const [loading, setLoading] = useState(false);

  // Reset loading state when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      setLoading(false);
    }
  }, [isOpen]);

  if (!videoData) return null;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={videoData.title}
      size="xl"
    >
      <div className="space-y-6">
        {/* Video player placeholder */}
        <div className="relative aspect-[9/16] max-h-[70vh] mx-auto bg-surface-subtle rounded-control overflow-hidden">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <svg
              className="h-20 w-20 text-text-tertiary"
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
            <p className="text-small text-text-secondary">
              Video preview unavailable
            </p>
            <p className="text-caption text-text-tertiary">
              Full video available after customization
            </p>
          </div>
        </div>

        {/* Metadata */}
        <div className="space-y-4">
          {/* Access badge */}
          <div>
            {videoData.available ? (
              <Badge variant="included" icon="✓">
                Included in your plan
              </Badge>
            ) : (
              <Badge variant="locked" icon="🔒">
                Locked
              </Badge>
            )}
          </div>

          {/* Title */}
          <div>
            <h2 className="heading-3">{videoData.title}</h2>
            {videoData.description && (
              <p className="mt-2 body-text-secondary">{videoData.description}</p>
            )}
          </div>

          {/* Tags */}
          {(videoData.category || videoData.emotion) && (
            <div className="flex flex-wrap gap-2">
              {videoData.category && (
                <span className="rounded-full bg-surface-subtle px-3 py-1 text-small text-text-secondary">
                  {videoData.category}
                </span>
              )}
              {videoData.emotion && (
                <span className="rounded-full bg-surface-subtle px-3 py-1 text-small text-text-secondary">
                  {videoData.emotion}
                </span>
              )}
            </div>
          )}

          {/* Lock message */}
          {!videoData.available && videoData.lockLabel && (
            <div className="rounded-card bg-info-light border border-info px-4 py-3">
              <p className="text-small text-info-dark">
                <strong>Not included.</strong> {videoData.lockLabel}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={onClose}
          >
            Close
          </Button>
          
          {videoData.available ? (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => {
                setLoading(true);
                onCustomize?.();
              }}
              loading={loading}
            >
              Customize in Studio
            </Button>
          ) : (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => {
                window.location.href = "/pricing";
              }}
            >
              View Access Options
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
