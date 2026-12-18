/**
 * Library Page
 * 
 * Browse reaction videos with search, filters, and preview.
 * Shows available and locked videos based on user entitlements.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/Input";
import { VideoCard } from "@/components/library/VideoCard";
import { VideoPreviewModal } from "@/components/library/VideoPreviewModal";
import { LibraryFilters, type AccessFilter } from "@/components/library/LibraryFilters";
import { Button } from "@/components/ui/Button";

interface VideoItem {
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
}

interface LibraryResponse {
  items: VideoItem[];
  nextCursor: string | null;
  entitlement: {
    hasAccess: boolean;
    isLifetime: boolean;
    isMonthlyActive: boolean;
  } | null;
}

export function LibraryBrowser() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [filteredVideos, setFilteredVideos] = useState<VideoItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [entitlement, setEntitlement] = useState<LibraryResponse["entitlement"]>(null);

  // Load library
  const loadLibrary = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/library?limit=50");
      
      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "Sign in to browse the library."
            : "Library could not be loaded."
        );
      }

      const data: LibraryResponse = await response.json();
      setVideos(data.items);
      setFilteredVideos(data.items);
      setEntitlement(data.entitlement);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load library"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    loadLibrary()
      .catch((err) => {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : "Failed to load library"
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [loadLibrary]);

  // Apply filters
  useEffect(() => {
    let filtered = videos;

    // Access filter
    if (accessFilter === "included") {
      filtered = filtered.filter((v) => v.available);
    } else if (accessFilter === "locked") {
      filtered = filtered.filter((v) => !v.available);
    }

    // Category filter
    if (categoryFilter) {
      filtered = filtered.filter((v) => v.category === categoryFilter);
    }

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.title.toLowerCase().includes(query) ||
          v.description?.toLowerCase().includes(query) ||
          v.category?.toLowerCase().includes(query) ||
          v.creatorName?.toLowerCase().includes(query) ||
          v.emotion?.toLowerCase().includes(query)
      );
    }

    setFilteredVideos(filtered);
  }, [videos, accessFilter, categoryFilter, searchQuery]);

  // Extract unique categories
  const categories = Array.from(
    new Set(videos.map((v) => v.category).filter(Boolean) as string[])
  ).sort();

  const hasActiveFilters =
    accessFilter !== "all" || categoryFilter !== null || searchQuery.trim() !== "";

  const clearFilters = () => {
    setAccessFilter("all");
    setCategoryFilter(null);
    setSearchQuery("");
  };

  const previewVideo = videos.find((v) => v.id === previewVideoId);

  // Loading state
  if (loading) {
    return (
      <DashboardLayout currentPage="library">
        <div className="mx-auto w-full max-w-7xl">
          <div className="mb-8 animate-pulse">
            <div className="h-10 w-64 bg-surface-subtle rounded mb-2" />
            <div className="h-5 w-96 bg-surface-subtle rounded" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card p-0 overflow-hidden">
                <div className="aspect-[9/16] bg-surface-subtle" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-surface-subtle rounded w-3/4" />
                  <div className="h-3 bg-surface-subtle rounded w-full" />
                  <div className="h-8 bg-surface-subtle rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Error state
  if (error) {
    return (
      <DashboardLayout currentPage="library">
        <div className="mx-auto w-full max-w-7xl">
          <div className="card p-8 text-center">
            <div className="mb-4 flex justify-center">
              <svg
                className="h-12 w-12 text-error"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <h2 className="heading-2">Library Unavailable</h2>
            <p className="mt-2 body-text-secondary">{error}</p>
            <Button
              className="mt-6"
              variant="primary"
              onClick={() => window.location.reload()}
            >
              Try Again
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="library">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1">Explore the Reaction Library</h1>
          <p className="mt-2 body-text-secondary">
            Browse reaction videos and find the right starting point for your next creation.
          </p>
          {entitlement && !entitlement.hasAccess && (
            <div className="mt-4 rounded-card bg-warning-light border border-warning px-4 py-3">
              <p className="text-small text-warning-dark">
                <strong>No active plan.</strong> Get a Lifetime or Monthly plan to unlock the library.{" "}
                <a href="/pricing" className="underline hover:no-underline">
                  View pricing
                </a>
              </p>
            </div>
          )}
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            type="search"
            placeholder="Search reactions by title, category, or emotion..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            }
            fullWidth
          />
        </div>

        {/* Filters and results */}
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          {/* Filters sidebar */}
          <aside>
            <LibraryFilters
              accessFilter={accessFilter}
              onAccessFilterChange={setAccessFilter}
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
              categories={categories}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
            />
          </aside>

          {/* Video grid */}
          <main>
            {/* Results count */}
            <div className="mb-4 flex items-center justify-between">
              <p className="text-small text-text-secondary">
                {filteredVideos.length} {filteredVideos.length === 1 ? "video" : "videos"}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-small text-brand-primary hover:underline"
                >
                  Clear filters
                </button>
              )}
            </div>

            {/* Video grid */}
            {filteredVideos.length === 0 ? (
              <div className="card p-16 text-center">
                <div className="mb-4 flex justify-center">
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
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <h3 className="heading-3">No videos found</h3>
                <p className="mt-2 body-text-secondary">
                  {searchQuery.trim()
                    ? "Try a different search term or adjust your filters."
                    : "Try adjusting your filters or browse all videos."}
                </p>
                {hasActiveFilters && (
                  <Button className="mt-4" variant="secondary" onClick={clearFilters}>
                    Clear all filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
                {filteredVideos.map((video) => (
                  <VideoCard
                    key={video.id}
                    {...video}
                    onPreview={(id) => setPreviewVideoId(id)}
                    onCustomize={(id) => {
                      // Navigate to Studio with selected video
                      router.push(`/studio?videoId=${id}`);
                    }}
                  />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Preview modal */}
      {previewVideo && (
        <VideoPreviewModal
          isOpen={previewVideoId !== null}
          onClose={() => setPreviewVideoId(null)}
          videoId={previewVideo.id}
          videoData={previewVideo}
          onCustomize={() => {
            router.push(`/studio?videoId=${previewVideo.id}`);
          }}
        />
      )}
    </DashboardLayout>
  );
}
