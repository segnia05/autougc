/**
 * Dialog Component
 * 
 * Accessible modal dialog with overlay
 */

"use client";

import { HTMLAttributes, useEffect, forwardRef } from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./Button";

export interface DialogProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

export const Dialog = forwardRef<HTMLDivElement, DialogProps>(
  (
    {
      open,
      onClose,
      title,
      description,
      size = "md",
      className,
      children,
      ...props
    },
    ref
  ) => {
    // Lock body scroll when dialog is open
    useEffect(() => {
      if (open) {
        document.body.style.overflow = "hidden";
      } else {
        document.body.style.overflow = "";
      }
      
      return () => {
        document.body.style.overflow = "";
      };
    }, [open]);

    // Handle ESC key
    useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape" && open) {
          onClose();
        }
      };

      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }, [open, onClose]);

    if (!open) return null;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "dialog-title" : undefined}
        aria-describedby={description ? "dialog-description" : undefined}
      >
        {/* Overlay */}
        <div
          className="absolute inset-0 bg-text-primary/50 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />

        {/* Dialog content */}
        <div
          ref={ref}
          className={cn(
            "relative bg-surface-default rounded-card-lg shadow-elevated animate-slide-up max-h-[90vh] overflow-auto",
            size === "sm" && "max-w-sm",
            size === "md" && "max-w-md",
            size === "lg" && "max-w-lg",
            size === "xl" && "max-w-xl",
            className
          )}
          {...props}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-control hover:bg-surface-hover transition-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
            aria-label="Close dialog"
          >
            <svg
              className="w-5 h-5 text-text-secondary"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          {/* Header */}
          {(title || description) && (
            <div className="p-6 pb-4">
              {title && (
                <h2 id="dialog-title" className="heading-2 pr-8">
                  {title}
                </h2>
              )}
              {description && (
                <p
                  id="dialog-description"
                  className="text-body text-text-secondary mt-2"
                >
                  {description}
                </p>
              )}
            </div>
          )}

          {/* Content */}
          <div className={cn("p-6", (title || description) && "pt-0")}>
            {children}
          </div>
        </div>
      </div>
    );
  }
);

Dialog.displayName = "Dialog";

export interface DialogFooterProps extends HTMLAttributes<HTMLDivElement> {}

export const DialogFooter = forwardRef<HTMLDivElement, DialogFooterProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 gap-2 pt-4 border-t border-border-default",
          className
        )}
        {...props}
      />
    );
  }
);

DialogFooter.displayName = "DialogFooter";
