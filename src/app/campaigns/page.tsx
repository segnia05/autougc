"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import { ScheduleModal } from "@/components/studio/ScheduleModal";

type ExportVideo = {
  id: string;
  projectName: string;
  caption: string;
  durationSeconds: number;
  renderStatus: string;
  videoUrl: string | null;
  errorMessage: string | null;
  aspectRatio: string;
  createdAt: string;
  studioProjectId: string | null;
  scheduledSlot: {
    id: string;
    scheduledFor: string;
    accountHandle: string;
    platform: string;
    publishStatus: string;
    errorLog: string | null;
  } | null;
};

type Filter = "all" | "exported" | "scheduled" | "posted" | "failed";

function statusLabel(video: ExportVideo): string {
  const post = video.scheduledSlot;
  if (post?.publishStatus === "published") return "Posted";
  if (post?.publishStatus === "processing") return "Posting";
  if (post?.publishStatus === "failed") return "Not posted";
  if (post?.publishStatus === "pending") return "Scheduled";
  if (video.renderStatus === "completed") return "Exported";
  if (video.renderStatus === "failed") return "Export failed";
  if (video.renderStatus === "queued" || video.renderStatus === "rendering") return "Rendering";
  return video.renderStatus;
}

function statusClass(label: string): string {
  if (label === "Posted" || label === "Exported") return "bg-[#171717] text-white";
  if (label === "Scheduled" || label === "Posting") return "bg-[#F0EEFF] text-[#E7B66F]";
  if (label === "Not posted" || label === "Export failed") return "bg-[#F0EEFF] text-[#C53B3B]";
  return "bg-[#171A1E] text-[#A4A9B1]";
}

function matches(video: ExportVideo, filter: Filter, query: string): boolean {
  if (filter === "exported" && video.renderStatus !== "completed") return false;
  if (filter === "scheduled" && video.scheduledSlot?.publishStatus !== "pending") return false;
  if (filter === "posted" && video.scheduledSlot?.publishStatus !== "published") return false;
  if (filter === "failed" && video.renderStatus !== "failed" && video.scheduledSlot?.publishStatus !== "failed") return false;
  if (!query.trim()) return true;
  return `${video.projectName} ${video.caption}`.toLowerCase().includes(query.trim().toLowerCase());
}

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function platformName(platform: string): string {
  if (platform === "tiktok") return "TikTok";
  if (platform === "instagram") return "Instagram";
  if (platform === "youtube") return "YouTube";
  return platform;
}

export default function ExportsPage() {
  const [videos, setVideos] = useState<ExportVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [scheduling, setScheduling] = useState<ExportVideo | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/v1/videos");
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !Array.isArray(body.videos)) {
      const message = body.error;
      throw new Error(typeof message === "string" ? message : message?.message || "Exports could not be loaded.");
    }
    setVideos(body.videos);
  }, []);

  useEffect(() => {
    let ignore = false;
    void load()
      .catch((loadError) => {
        if (!ignore) setError(loadError instanceof Error ? loadError.message : "Exports could not be loaded.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [load]);

  async function removeExport(video: ExportVideo) {
    if (!window.confirm("Remove this export from the workspace? A post that is already live is not deleted from the platform.")) return;
    setNotice(null);
    const response = await fetch(`/api/v1/videos?videoId=${encodeURIComponent(video.id)}`, { method: "DELETE" });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      setNotice(typeof body.error === "string" ? body.error : "The export could not be removed.");
      return;
    }
    setVideos((current) => current.filter((item) => item.id !== video.id));
  }

  const visible = videos.filter((video) => matches(video, filter, query));
  const counts = {
    all: videos.length,
    exported: videos.filter((video) => video.renderStatus === "completed").length,
    scheduled: videos.filter((video) => video.scheduledSlot?.publishStatus === "pending").length,
    posted: videos.filter((video) => video.scheduledSlot?.publishStatus === "published").length,
    failed: videos.filter((video) => video.renderStatus === "failed" || video.scheduledSlot?.publishStatus === "failed").length,
  };
  const filters: Array<[Filter, string, number]> = [
    ["all", "All", counts.all],
    ["exported", "Exported", counts.exported],
    ["scheduled", "Scheduled", counts.scheduled],
    ["posted", "Posted", counts.posted],
    ["failed", "Failed", counts.failed],
  ];

  return (
    <AppShell title="Exports">
      <div className="flex flex-col gap-8">
        <section className="overflow-hidden rounded-[2rem] border border-[#272B31] bg-[#171A1E] shadow-[0_20px_50px_rgba(24,24,27,0.05)]">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.4fr_0.8fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Workspace</p>
              <p className="mt-3 text-4xl font-semibold tracking-tight text-[#F5F6F7]">Your exports</p>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A4A9B1]">
                Finished reaction videos from Studio. Download a file, open it again, or put it on the schedule. A scheduled video is not live until it says Posted.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link href="/library" className="inline-flex h-12 items-center rounded-full bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408] shadow-sm transition duration-200 hover:-translate-y-px hover:bg-[#F0C98F]">
                Choose a clip
              </Link>
              <Link href="/studio" className="inline-flex h-12 items-center rounded-full border border-[#272B31] bg-[#171A1E] px-5 text-sm font-semibold text-[#F5F6F7] transition duration-200 hover:-translate-y-px hover:bg-[#171A1E]">
                Open Studio
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 border-t border-[#272B31]">
            {[
              ["Exported", counts.exported],
              ["Scheduled", counts.scheduled],
              ["Posted", counts.posted],
            ].map(([label, value]) => (
              <div key={String(label)} className="border-[#272B31] px-6 py-5 not-last:border-r">
                <p className="text-2xl font-semibold tracking-tight text-[#F5F6F7]">{loading ? "–" : value}</p>
                <p className="mt-1 text-xs font-medium text-[#A4A9B1]">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-col gap-3 rounded-[1.5rem] border border-[#272B31] bg-[#171A1E] p-3 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Filter exports">
            {filters.map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={filter === id}
                onClick={() => setFilter(id)}
                className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition duration-200 ${filter === id ? "bg-[#171717] text-white" : "text-[#A4A9B1] hover:bg-[#171A1E]"}`}
              >
                {label}
                <span className="ml-2 text-xs opacity-70">{count}</span>
              </button>
            ))}
          </div>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search title or caption"
            aria-label="Search exports"
            className="h-11 w-full rounded-full border border-[#272B31] bg-[#171A1E] px-4 text-sm text-[#F5F6F7] outline-none placeholder:text-[#A4A9B1] focus:border-[#E7B66F] sm:max-w-xs"
          />
        </div>

        {notice ? (
          <p className="rounded-2xl border border-[#272B31] bg-[#171A1E] px-4 py-3 text-sm text-[#A4A9B1]" role="status">
            {notice}
          </p>
        ) : null}
        {error ? (
          <div className="rounded-[1.5rem] border border-[#DDD8FB] bg-[#F0EEFF] px-6 py-5" role="alert">
            <p className="font-semibold text-[#C53B3B]">Exports could not be loaded</p>
            <p className="mt-1 text-sm text-[#C53B3B]">{error}</p>
          </div>
        ) : null}

        {loading ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <li key={item} className="overflow-hidden rounded-[1.6rem] border border-[#272B31] bg-[#171A1E]">
                <div className="aspect-[9/16] animate-pulse bg-[#E7E7E4]" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-24 animate-pulse rounded-full bg-[#E7E7E4]" />
                  <div className="h-5 w-40 animate-pulse rounded-full bg-[#E7E7E4]" />
                  <div className="h-4 w-full animate-pulse rounded-full bg-[#E7E7E4]" />
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {!loading && !error && visible.length === 0 ? (
          <section className="rounded-[2rem] border border-dashed border-[#D4D4D0] bg-[#171A1E] px-6 py-16 text-center">
            <div className="mx-auto mb-6 aspect-[9/16] w-24 rounded-[1.4rem] border border-[#272B31] bg-[#171717] shadow-[0_16px_40px_rgba(24,24,27,0.12)]" />
            <h2 className="text-2xl font-semibold tracking-tight">No exports in this view</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A4A9B1]">
              {videos.length === 0
                ? "Pick a reaction clip, write the line in Studio, and export it. The file will show up here."
                : "Nothing matches this filter. Try All, or clear the search."}
            </p>
            <Link href="/library" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408]">
              Browse the library
            </Link>
          </section>
        ) : null}

        {!loading && !error && visible.length > 0 ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((video) => {
              const label = statusLabel(video);
              return (
                <li key={video.id} className="flex flex-col overflow-hidden rounded-[1.6rem] border border-[#272B31] bg-[#171A1E] shadow-[0_12px_32px_rgba(24,24,27,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(24,24,27,0.07)]">
                  <div className="relative bg-[#171717]">
                    {video.renderStatus === "completed" && video.videoUrl ? (
                      <video
                        src={video.videoUrl}
                        controls
                        muted
                        playsInline
                        preload="metadata"
                        className="aspect-[9/16] w-full bg-black object-contain"
                        aria-label={`${video.projectName} preview`}
                      />
                    ) : (
                      <div className="flex aspect-[9/16] items-center justify-center px-6 text-center text-sm text-white/75">
                        {video.renderStatus === "failed" ? "This export did not finish." : "The preview appears when the file is ready."}
                      </div>
                    )}
                    <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[11px] font-semibold ${statusClass(label)}`}>
                      {label}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div>
                      <h2 className="line-clamp-1 text-lg font-semibold tracking-tight">{video.projectName}</h2>
                      <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-[#A4A9B1]">{video.caption || "No caption yet."}</p>
                    </div>
                    <p className="text-xs font-medium text-[#A4A9B1]">
                      {Math.max(1, Math.round(video.durationSeconds))}s · {video.aspectRatio} · {formatWhen(video.createdAt)}
                    </p>
                    {video.errorMessage ? <p className="text-sm text-[#C53B3B]">{video.errorMessage}</p> : null}
                    {video.scheduledSlot ? (
                      <p className="rounded-2xl bg-[#171A1E] px-3 py-2 text-sm text-[#A4A9B1]">
                        {platformName(video.scheduledSlot.platform)} · {video.scheduledSlot.accountHandle}
                        <span className="mt-1 block text-xs text-[#A4A9B1]">{formatWhen(video.scheduledSlot.scheduledFor)}</span>
                        {video.scheduledSlot.errorLog ? <span className="mt-1 block text-xs text-[#C53B3B]">{video.scheduledSlot.errorLog}</span> : null}
                      </p>
                    ) : null}
                    <div className="mt-auto flex flex-wrap gap-2 pt-2">
                      {video.renderStatus === "completed" && video.videoUrl ? (
                        <a href={video.videoUrl} className="inline-flex h-11 items-center rounded-full bg-[#E7B66F] px-4 text-sm font-semibold text-[#1A1408] transition duration-200 hover:-translate-y-px hover:bg-[#F0C98F]">
                          Download
                        </a>
                      ) : null}
                      {video.studioProjectId ? (
                        <Link href={`/studio?project=${video.studioProjectId}`} className="inline-flex h-11 items-center rounded-full border border-[#272B31] px-4 text-sm font-semibold transition duration-200 hover:-translate-y-px hover:bg-[#171A1E]">
                          Studio
                        </Link>
                      ) : null}
                      {video.renderStatus === "completed" && video.scheduledSlot?.publishStatus !== "published" ? (
                        <button type="button" onClick={() => setScheduling(video)} className="inline-flex h-11 items-center rounded-full border border-[#272B31] px-4 text-sm font-semibold transition duration-200 hover:-translate-y-px hover:bg-[#171A1E]">
                          Schedule
                        </button>
                      ) : null}
                      <button type="button" onClick={() => void removeExport(video)} className="inline-flex h-11 items-center rounded-full px-3 text-sm font-semibold text-[#C53B3B] transition duration-200 hover:bg-[#F0EEFF]">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
      <ScheduleModal
        isOpen={Boolean(scheduling)}
        onClose={() => setScheduling(null)}
        defaultCaption={scheduling?.caption || ""}
        videoId={scheduling?.id}
        returnPath="/campaigns"
        onScheduled={() => {
          void load().catch(() => setNotice("The schedule was saved, but the list could not be refreshed."));
        }}
      />
    </AppShell>
  );
}
