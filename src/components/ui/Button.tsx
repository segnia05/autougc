/**
 * Button Component
 * 
 * Tikreels design system button with variants:
 * - primary: Main actions (brand primary color)
 * - secondary: Secondary actions (outlined)
 * - tertiary/ghost: Subtle actions
 * - destructive: Dangerous actions
 */

import { ButtonHTMLAttributes, forwardRef } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils/cn";

const buttonVariants = cva(
  // Base styles
  "inline-flex items-center justify-center gap-2 font-medium transition-base rounded-button disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
  {
    variants: {
      variant: {
        primary:
          "bg-brand-primary text-[#1A1408] hover:bg-brand-primary-hover active:bg-brand-primary-active focus-visible:ring-brand-primary",
        secondary:
          "bg-surface-default border-2 border-brand-primary text-brand-primary hover:bg-surface-hover active:bg-surface-subtle focus-visible:ring-brand-primary",
        ghost:
          "text-brand-primary hover:bg-surface-hover active:bg-surface-subtle focus-visible:ring-brand-primary",
        destructive:
          "bg-error text-white hover:bg-error-dark active:bg-error-dark focus-visible:ring-error",
        // Studio variants
        "studio-primary":
          "bg-studio-accent text-white hover:bg-studio-accent-hover active:bg-studio-accent-active focus-visible:ring-studio-accent",
        "studio-secondary":
          "bg-studio-elevated border border-studio-border text-studio-text-primary hover:bg-studio-panel focus-visible:ring-studio-accent",
        "studio-ghost":
          "text-studio-text-secondary hover:bg-studio-panel focus-visible:ring-studio-accent",
      },
      size: {
        sm: "h-8 px-3 text-small",
        md: "h-10 px-4 text-body",
        lg: "h-12 px-6 text-body",
        xl: "h-14 px-8 text-h4",
        icon: "h-10 w-10",
      },
      fullWidth: {
        true: "w-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      fullWidth,
      loading,
      disabled,
      leftIcon,
      rightIcon,
      asChild,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? "span" : "button";
    
    if (asChild) {
      return (
        <span className={cn(buttonVariants({ variant, size, fullWidth }), className)}>
          {children}
        </span>
      );
    }
    
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        )}
        {!loading && leftIcon && leftIcon}
        {children}
        {!loading && rightIcon && rightIcon}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
