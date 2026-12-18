/**
 * Video Card
 * 
 * Individual video card for library grid.
 * Shows thumbnail, title, duration, access badge, and preview/customize actions.
 */

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";

export interface VideoCardProps {
  id: string;
  title: string;
  description?: string;
  durationMs?: number;
  category?: string;
  creatorName?: string;
  fresh?: boolean;
  emotion?: string;
  available: boolean;
  lockLabel?: string | null;
  pool?: string;
  onPreview: (id: string) => void;
  onCustomize?: (id: string) => void;
}

function formatDuration(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

export function VideoCard({
  id,
  title,
  description,
  durationMs,
  category,
  creatorName,
  fresh,
  emotion,
  available,
  lockLabel,
  onPreview,
  onCustomize,
}: VideoCardProps) {
  return (
    <div className="card p-0 overflow-hidden card-hover group">
      {/* Thumbnail area */}
      <div className="relative aspect-[9/16] bg-surface-subtle">
        {/* Placeholder thumbnail - replace with actual video thumbnail when available */}
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            className="h-16 w-16 text-text-tertiary"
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

        {/* Duration badge */}
        {durationMs && (
          <div className="absolute bottom-2 right-2 rounded bg-text-primary/80 px-2 py-1 text-caption font-medium text-white backdrop-blur-sm">
            {formatDuration(durationMs)}
          </div>
        )}

        {/* Access badge */}
        <div className="absolute top-2 left-2 flex gap-1.5">
          {fresh ? <Badge variant="info">New</Badge> : null}
          {available ? (
            <Badge variant="included">Included</Badge>
          ) : (
            <Badge variant="locked">Locked</Badge>
          )}
        </div>

        {/* Preview overlay on hover */}
        <button
          type="button"
          onClick={() => onPreview(id)}
          className="absolute inset-0 flex items-center justify-center bg-text-primary/0 opacity-0 transition-all duration-200 group-hover:bg-text-primary/60 group-hover:opacity-100"
          aria-label={`Preview ${title}`}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#171A1E]">
            <svg
              className="h-6 w-6 text-brand-primary"
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </button>
      </div>

      {/* Card content */}
      <div className="p-4 space-y-3">
        {/* Category/emotion tags */}
        {(category || emotion) && (
          <div className="flex flex-wrap gap-1.5">
            {category && (
              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-caption text-text-secondary">
                {category}
              </span>
            )}
            {emotion && (
              <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-caption text-text-secondary">
                {emotion}
              </span>
            )}
          </div>
        )}

        {/* Title */}
        <h3 className="line-clamp-2 text-small font-semibold text-text-primary">
          {title}
        </h3>
        {creatorName ? (
          <p className="text-caption text-text-secondary">{creatorName}</p>
        ) : null}

        {/* Description */}
        {description && (
          <p className="line-clamp-2 text-caption text-text-secondary">
            {description}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          {available ? (
            <>
              <Button
                variant="primary"
                size="sm"
                fullWidth
                onClick={() => onCustomize?.(id)}
              >
                Customize
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onPreview(id)}
                className="flex-shrink-0"
                aria-label="Preview"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </Button>
            </>
          ) : (
            <div className="w-full">
              <Button
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => onPreview(id)}
              >
                Preview
              </Button>
              {lockLabel && (
                <p className="mt-2 text-caption text-text-secondary">
                  {lockLabel}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
