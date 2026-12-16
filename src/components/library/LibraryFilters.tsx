/**
 * Library Filters
 * 
 * Filter controls for library browsing.
 * Includes access filter (All, Included, Locked) and category filter.
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export type AccessFilter = "all" | "included" | "locked";

export interface LibraryFiltersProps {
  accessFilter: AccessFilter;
  onAccessFilterChange: (filter: AccessFilter) => void;
  categoryFilter: string | null;
  onCategoryFilterChange: (category: string | null) => void;
  categories?: string[];
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function LibraryFilters({
  accessFilter,
  onAccessFilterChange,
  categoryFilter,
  onCategoryFilterChange,
  categories = [],
  hasActiveFilters,
  onClearFilters,
}: LibraryFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="space-y-4">
      {/* Mobile: Filter button + active count */}
      <div className="flex items-center gap-3 lg:hidden">
        <Button
          variant="secondary"
          size="md"
          onClick={() => setIsOpen(!isOpen)}
          className="flex-1"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
          Filters
          {hasActiveFilters && (
            <Badge variant="info" className="ml-1">
              {(accessFilter !== "all" ? 1 : 0) + (categoryFilter ? 1 : 0)}
            </Badge>
          )}
        </Button>

        {hasActiveFilters && (
          <Button variant="ghost" size="md" onClick={onClearFilters}>
            Clear
          </Button>
        )}
      </div>

      {/* Desktop: Always visible filters */}
      <div className={`space-y-4 ${isOpen ? "block" : "hidden lg:block"}`}>
        {/* Access filter */}
        <div>
          <h3 className="text-small font-semibold text-text-primary mb-2">
            Access
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onAccessFilterChange("all")}
              className={`rounded-button px-3 py-2 text-small font-medium transition-base ${
                accessFilter === "all"
                  ? "bg-brand-primary text-white"
                  : "bg-surface-subtle text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => onAccessFilterChange("included")}
              className={`rounded-button px-3 py-2 text-small font-medium transition-base ${
                accessFilter === "included"
                  ? "bg-brand-primary text-white"
                  : "bg-surface-subtle text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              }`}
            >
              ✓ Included
            </button>
            <button
              type="button"
              onClick={() => onAccessFilterChange("locked")}
              className={`rounded-button px-3 py-2 text-small font-medium transition-base ${
                accessFilter === "locked"
                  ? "bg-brand-primary text-white"
                  : "bg-surface-subtle text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              }`}
            >
              🔒 Locked
            </button>
          </div>
        </div>

        {/* Category filter (only if categories exist) */}
        {categories.length > 0 && (
          <div>
            <h3 className="text-small font-semibold text-text-primary mb-2">
              Category
            </h3>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onCategoryFilterChange(null)}
                className={`rounded-button px-3 py-2 text-small font-medium transition-base ${
                  categoryFilter === null
                    ? "bg-brand-primary text-white"
                    : "bg-surface-subtle text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                }`}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryFilterChange(cat)}
                  className={`rounded-button px-3 py-2 text-small font-medium transition-base ${
                    categoryFilter === cat
                      ? "bg-brand-primary text-white"
                      : "bg-surface-subtle text-text-secondary hover:bg-surface-hover hover:text-text-primary"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Clear filters (desktop) */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearFilters}
            className="hidden lg:inline-flex"
          >
            Clear all filters
          </Button>
        )}
      </div>
    </div>
  );
}
