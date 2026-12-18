"use client";

import React, { useState } from "react";
import Link from "next/link";

interface WorkspaceCreditBadgeProps {
  brandName?: string;
  credits?: number;
  maxCredits?: number;
  percentageUsed?: number;
}

export default function WorkspaceCreditBadge({
  brandName = "Workspace",
  credits = 0,
  maxCredits = 0,
}: WorkspaceCreditBadgeProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="w-full rounded-xl border border-[var(--border-default)] bg-[#171A1E] px-3 py-3 text-left"
      >
        <p className="truncate text-sm font-medium">{brandName}</p>
        <p className="mt-0.5 text-xs leading-5 text-[#A4A9B1]">
          {credits} left this week{maxCredits > 0 ? ` of ${maxCredits}` : ""}
        </p>
      </button>
      {open && (
        <div className="absolute bottom-full left-0 right-0 z-20 mb-2 rounded-xl border border-[var(--border-default)] bg-[#171A1E] p-3 shadow-lg">
          <p className="text-sm text-[var(--text-secondary)]">A finished export or post uses one allowance. Doing both for the same video does not use two.</p>
          <Link
            href="/pricing"
            className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-lg bg-[var(--action-primary)] text-sm font-medium text-white"
            onClick={() => setOpen(false)}
          >
            View plans
          </Link>
        </div>
      )}
    </div>
  );
}
