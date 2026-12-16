/**
 * Export Dialog
 * 
 * Modal for confirming video export with allowance explanation.
 * Shows remaining allowance and cost before export starts.
 */

"use client";

import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  allowance: {
    remaining: number;
    limit: number;
  } | null;
  exporting?: boolean;
}

export function ExportDialog({
  isOpen,
  onClose,
  onConfirm,
  allowance,
  exporting,
}: ExportDialogProps) {
  const hasAllowance = allowance && allowance.remaining > 0;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Export Video"
      size="md"
    >
      <div className="space-y-6">
        {/* Allowance status */}
        {allowance && (
          <div className="rounded-card bg-surface-subtle p-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-small font-semibold text-text-primary">
                Weekly Allowance
              </h3>
              <Badge variant={hasAllowance ? "success" : "error"}>
                {allowance.remaining} / {allowance.limit} remaining
              </Badge>
            </div>
            <p className="text-small text-text-secondary">
              Exporting consumes 1 allowance. Publishing to social platforms shares the same allowance
              (export + publish = 1 use total, not 2).
            </p>
          </div>
        )}

        {/* Export details */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <svg
              className="h-5 w-5 flex-shrink-0 text-success mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <div>
              <p className="text-small font-medium text-text-primary">
                Video will be rendered
              </p>
              <p className="text-caption text-text-secondary">
                1920×1080 MP4, ready to download or publish
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <svg
              className="h-5 w-5 flex-shrink-0 text-success mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
            <div>
              <p className="text-small font-medium text-text-primary">
                Project will be saved
              </p>
              <p className="text-caption text-text-secondary">
                All text layers and styling preserved
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <svg
              className="h-5 w-5 flex-shrink-0 text-info mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-small font-medium text-text-primary">
                Rendering typically takes 1-2 minutes
              </p>
              <p className="text-caption text-text-secondary">
                You can leave this page while rendering
              </p>
            </div>
          </div>
        </div>

        {/* No allowance warning */}
        {!hasAllowance && (
          <div className="rounded-card bg-warning-light border border-warning p-4">
            <div className="flex items-start gap-3">
              <svg
                className="h-5 w-5 flex-shrink-0 text-warning-dark mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <div>
                <p className="text-small font-semibold text-warning-dark">
                  No allowance remaining
                </p>
                <p className="mt-1 text-small text-warning-dark">
                  Your weekly allowance resets soon. You can still save your project and export later,
                  or purchase a release pack for immediate access.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row gap-3">
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={onClose}
            disabled={exporting}
          >
            Cancel
          </Button>

          {hasAllowance ? (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={onConfirm}
              loading={exporting}
            >
              Export Video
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
              View Pricing
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
