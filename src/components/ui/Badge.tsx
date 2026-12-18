/**
 * Badge Component
 * 
 * Small status indicators and labels
 * - access: Library access states (included, locked, pack)
 * - status: Processing states (pending, success, error)
 * - plan: Membership types
 */

import { HTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption font-medium transition-base",
  {
    variants: {
      variant: {
        // Access badges
        included: "bg-success-light text-success-dark border border-success",
        locked: "bg-surface-subtle text-text-secondary border border-border-default",
        pack: "bg-info-light text-info-dark border border-info",
        
        // Status badges
        success: "bg-success-light text-success-dark border border-success",
        warning: "bg-warning-light text-warning-dark border border-warning",
        error: "bg-error-light text-error-dark border border-error",
        info: "bg-info-light text-info-dark border border-info",
        pending: "bg-surface-subtle text-text-secondary border border-border-default",
        
        // Plan badges
        lifetime: "bg-brand-primary text-[#1A1408]",
        emerald: "bg-success-light text-success-dark border border-success",
        monthly: "bg-info text-white",
        
        // Default
        default: "bg-surface-subtle text-text-primary border border-border-default",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  icon?: React.ReactNode;
  size?: "sm" | "md";
}

export const Badge = forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, icon, children, size: _size, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(badgeVariants({ variant }), className)}
        {...props}
      >
        {icon && <span className="flex-shrink-0">{icon}</span>}
        {children}
      </div>
    );
  }
);

Badge.displayName = "Badge";
