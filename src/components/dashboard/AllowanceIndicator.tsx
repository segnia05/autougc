/**
 * Allowance Indicator
 * 
 * Compact widget showing remaining weekly allowance.
 * Shows in top bar on all authenticated pages.
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface AllowanceData {
  remaining: number;
  limit: number;
  used: number;
  weekKey: string;
}

export function AllowanceIndicator() {
  const [allowance, setAllowance] = useState<AllowanceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    fetch("/api/v1/dashboard")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load allowance");
        return res.json();
      })
      .then((data) => {
        if (!ignore && data.allowance) {
          setAllowance(data.allowance);
        }
      })
      .catch(() => {
        // Fail silently for the compact indicator
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="hidden sm:flex items-center gap-2 rounded-button border border-border-default bg-surface-default px-3 py-1.5">
        <div className="h-4 w-16 animate-pulse rounded bg-surface-subtle" />
      </div>
    );
  }

  if (!allowance) return null;

  const percentage = allowance.limit > 0 ? (allowance.used / allowance.limit) * 100 : 0;
  const isLow = percentage >= 80;
  const isCritical = percentage >= 95;

  return (
    <Link
      href="/dashboard"
      className="hidden sm:flex items-center gap-3 rounded-button border border-border-default bg-surface-default px-3 py-1.5 text-small transition-base hover:bg-surface-hover"
      title="Weekly publishing allowance"
    >
      {/* Icon */}
      <svg
        className={`h-4 w-4 ${
          isCritical
            ? "text-error"
            : isLow
            ? "text-warning"
            : "text-success"
        }`}
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 10V3L4 14h7v7l9-11h-7z"
        />
      </svg>

      {/* Remaining count */}
      <div className="flex items-baseline gap-1">
        <span className="font-semibold tabular-nums text-text-primary">
          {allowance.remaining}
        </span>
        <span className="text-caption text-text-secondary">/ {allowance.limit}</span>
      </div>

      {/* Mini progress bar */}
      <div className="hidden md:flex h-1.5 w-12 overflow-hidden rounded-full bg-surface-subtle">
        <div
          className={`h-full transition-all ${
            isCritical
              ? "bg-error"
              : isLow
              ? "bg-warning"
              : "bg-success"
          }`}
          style={{ width: `${100 - percentage}%` }}
        />
      </div>
    </Link>
  );
}
