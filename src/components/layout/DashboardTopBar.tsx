/**
 * Dashboard Top Bar
 * 
 * Top navigation bar with account menu and allowance indicator.
 * Shows hamburger menu on mobile.
 */

"use client";

import { useUser } from "@clerk/nextjs";
import { AccountMenu } from "@/components/dashboard/AccountMenu";
import { AllowanceIndicator } from "@/components/dashboard/AllowanceIndicator";

interface DashboardTopBarProps {
  onMenuClick: () => void;
}

export function DashboardTopBar({ onMenuClick }: DashboardTopBarProps) {
  const { isLoaded, isSignedIn } = useUser();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border-default bg-surface-default px-4 sm:px-6 lg:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-button p-2 text-text-secondary hover:bg-surface-hover hover:text-text-primary lg:hidden"
        aria-label="Open menu"
      >
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Spacer on desktop */}
      <div className="flex-1 lg:block hidden" />

      {/* Right side: Allowance + Account */}
      <div className="flex items-center gap-4">
        {/* Allowance indicator */}
        {isLoaded && isSignedIn && <AllowanceIndicator />}

        {/* Account menu */}
        {isLoaded && isSignedIn && <AccountMenu />}
      </div>
    </header>
  );
}
