/**
 * Projects Page
 * 
 * Manage saved video projects with search, filters, and quick actions.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Dialog } from "@/components/ui/Dialog";

interface Project {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  durationMs?: number;
  aspectRatio?: string;
}

export default function ProjectsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Load projects
  const loadProjects = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/projects");
      if (!response.ok) {
        throw new Error("Failed to load projects");
      }
      const data = await response.json();
      setProjects(data.projects || []);
      setFilteredProjects(data.projects || []);
    } catch (error) {
      console.error("Failed to load projects:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  // Filter projects by search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredProjects(projects);
      return;
    }

    const query = searchQuery.toLowerCase();
    setFilteredProjects(
      projects.filter((p) => p.title.toLowerCase().includes(query))
    );
  }, [projects, searchQuery]);

  const handleOpenProject = (projectId: string) => {
    router.push(`/studio?project=${projectId}`);
  };

  const handleDeleteProject = async () => {
    if (!projectToDelete) return;

    setDeleting(true);
    try {
      const response = await fetch(`/api/v1/projects/${projectToDelete.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setProjects(projects.filter((p) => p.id !== projectToDelete.id));
        setDeleteDialogOpen(false);
        setProjectToDelete(null);
      }
    } catch (error) {
      console.error("Failed to delete project:", error);
    } finally {
      setDeleting(false);
    }
  };

  const formatDate = (iso: string) => {
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return "—";
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  // Loading state
  if (loading) {
    return (
      <DashboardLayout currentPage="projects">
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
                </div>
              </div>
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="projects">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="heading-1">Your Projects</h1>
              <p className="mt-2 body-text-secondary">
                Manage your saved creative work and continue editing.
              </p>
            </div>
            <Button
              variant="primary"
              size="lg"
              onClick={() => router.push("/library")}
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Project
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            type="search"
            placeholder="Search projects by title..."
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

        {/* Results count */}
        <div className="mb-4">
          <p className="text-small text-text-secondary">
            {filteredProjects.length} {filteredProjects.length === 1 ? "project" : "projects"}
          </p>
        </div>

        {/* Empty state */}
        {filteredProjects.length === 0 && !searchQuery && (
          <div className="card p-16 text-center">
            <div className="mb-6 flex justify-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-primary/10">
                <svg
                  className="h-10 w-10 text-brand-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
            </div>
            <h2 className="heading-2">No projects yet</h2>
            <p className="mt-2 body-text-secondary max-w-md mx-auto">
              Start creating by choosing a reaction video from the library
            </p>
            <Button
              className="mt-6"
              variant="primary"
              size="lg"
              onClick={() => router.push("/library")}
            >
              Browse Library
            </Button>
          </div>
        )}

        {/* No results */}
        {filteredProjects.length === 0 && searchQuery && (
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
            <h3 className="heading-3">No projects found</h3>
            <p className="mt-2 body-text-secondary">
              Try a different search term
            </p>
            <Button
              className="mt-4"
              variant="ghost"
              onClick={() => setSearchQuery("")}
            >
              Clear search
            </Button>
          </div>
        )}

        {/* Project grid */}
        {filteredProjects.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="card p-0 overflow-hidden card-hover group"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[9/16] bg-surface-subtle">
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
                  {project.durationMs && (
                    <div className="absolute bottom-2 right-2 rounded bg-text-primary/80 px-2 py-1 text-caption font-medium text-white backdrop-blur-sm">
                      {formatDuration(project.durationMs)}
                    </div>
                  )}

                  {/* Aspect ratio badge */}
                  {project.aspectRatio && (
                    <div className="absolute top-2 left-2">
                      <Badge variant="default">
                        {project.aspectRatio}
                      </Badge>
                    </div>
                  )}

                  {/* Open overlay on hover */}
                  <button
                    type="button"
                    onClick={() => handleOpenProject(project.id)}
                    className="absolute inset-0 flex items-center justify-center bg-text-primary/0 opacity-0 transition-all duration-200 group-hover:bg-text-primary/60 group-hover:opacity-100"
                    aria-label={`Open ${project.title}`}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#171A1E]">
                        <svg
                          className="h-6 w-6 text-brand-primary"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </div>
                      <span className="text-caption font-medium text-white">
                        Open in Studio
                      </span>
                    </div>
                  </button>
                </div>

                {/* Card content */}
                <div className="p-4 space-y-3">
                  {/* Title */}
                  <h3 className="line-clamp-2 text-small font-semibold text-text-primary">
                    {project.title}
                  </h3>

                  {/* Dates */}
                  <div className="flex items-center gap-2 text-caption text-text-secondary">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Updated {formatDate(project.updatedAt)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-1">
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={() => handleOpenProject(project.id)}
                    >
                      Open
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setProjectToDelete(project);
                        setDeleteDialogOpen(true);
                      }}
                      className="flex-shrink-0"
                      aria-label="Delete project"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {projectToDelete && (
        <Dialog
          isOpen={deleteDialogOpen}
          onClose={() => {
            setDeleteDialogOpen(false);
            setProjectToDelete(null);
          }}
          title="Delete Project"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-body text-text-primary">
              Are you sure you want to delete <strong>{projectToDelete.title}</strong>?
            </p>
            <p className="text-small text-text-secondary">
              This action cannot be undone. Your exported videos will not be affected.
            </p>

            <div className="flex flex-col-reverse sm:flex-row gap-3">
              <Button
                variant="secondary"
                size="lg"
                fullWidth
                onClick={() => {
                  setDeleteDialogOpen(false);
                  setProjectToDelete(null);
                }}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="lg"
                fullWidth
                onClick={handleDeleteProject}
                loading={deleting}
              >
                Delete Project
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </DashboardLayout>
  );
}
