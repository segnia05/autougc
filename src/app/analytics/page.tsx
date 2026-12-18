"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";

type Overview = {
  publishedPostsCount: number;
  scheduledCount: number;
  metricsSource: string;
};

type AnalyticsPost = {
  id: string;
  caption: string;
  scheduledFor: string;
  postUrl: string | null;
  platform: string;
  accountHandle: string;
};

function platformName(platform: string): string {
  if (platform === "tiktok") return "TikTok";
  if (platform === "instagram") return "Instagram";
  if (platform === "youtube") return "YouTube";
  return platform;
}

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso));
}

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [posts, setPosts] = useState<AnalyticsPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const response = await fetch("/api/v1/analytics");
    const body = await response.json().catch(() => ({}));
    if (!response.ok || !body.success) {
      const message = body.error?.message || body.error;
      throw new Error(typeof message === "string" ? message : "Analytics could not be loaded.");
    }
    setOverview(body.overview);
    setPosts(Array.isArray(body.posts) ? body.posts : []);
  }, []);

  useEffect(() => {
    let ignore = false;
    void load()
      .catch((loadError) => {
        if (!ignore) setError(loadError instanceof Error ? loadError.message : "Analytics could not be loaded.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [load]);

  const posted = overview?.publishedPostsCount ?? 0;
  const waiting = overview?.scheduledCount ?? 0;

  return (
    <AppShell title="Analytics">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <section className="rise-in overflow-hidden rounded-[2rem] border border-[#272B31] bg-[#171A1E] shadow-[0_20px_50px_rgba(24,24,27,0.05)]">
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.3fr_0.7fr] lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E7B66F]">Performance</p>
              <h2 className="mt-3 text-4xl font-semibold tracking-tight">Analytics</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A4A9B1]">
                Views, likes, and comments appear here only after a video is posted and the platform sends numbers back. Nothing on this page is estimated.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#171A1E] px-4 py-4">
                <p className="text-2xl font-semibold tracking-tight">{loading ? "–" : posted}</p>
                <p className="mt-1 text-xs font-medium text-[#A4A9B1]">Posted</p>
              </div>
              <div className="rounded-2xl bg-[#F0EEFF] px-4 py-4">
                <p className="text-2xl font-semibold tracking-tight">{loading ? "–" : waiting}</p>
                <p className="mt-1 text-xs font-medium text-[#A4A9B1]">Not posted yet</p>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-4">
          {["Views", "Likes", "Comments", "Shares"].map((label) => (
            <article key={label} className="rounded-[1.4rem] border border-[#272B31] bg-[#171A1E] px-5 py-5">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A4A9B1]">{label}</p>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-[#F5F6F7]">—</p>
              <p className="mt-2 text-sm text-[#A4A9B1]">Not retrieved</p>
            </article>
          ))}
        </section>

        {error ? (
          <p className="rounded-2xl border border-[#DDD8FB] bg-[#F0EEFF] px-4 py-3 text-sm text-[#C53B3B]" role="alert">{error}</p>
        ) : null}

        {loading ? (
          <div className="grid gap-3" aria-hidden="true">
            {[0, 1].map((item) => (
              <div key={item} className="h-28 animate-pulse rounded-[1.4rem] bg-[#E7E7E4]" />
            ))}
          </div>
        ) : null}

        {!loading && !error && posts.length === 0 ? (
          <section className="rounded-[2rem] border border-dashed border-[#D4D4D0] bg-[#171A1E] px-6 py-14 text-center">
            <div className="mx-auto flex h-16 items-end justify-center gap-2" aria-hidden="true">
              {[18, 28, 22, 34, 16].map((height) => (
                <span key={height} className="w-3 rounded-t-md bg-[#E7E7E4]" style={{ height }} />
              ))}
            </div>
            <h2 className="mt-6 text-2xl font-semibold tracking-tight">No posted videos yet</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A4A9B1]">
              {waiting > 0
                ? `${waiting} ${waiting === 1 ? "video is" : "videos are"} on the schedule. Metrics stay empty until a platform reports them.`
                : "Export a clip, then schedule it. This page stays empty until a post is actually live."}
            </p>
            <Link href="/campaigns" className="mt-6 inline-flex h-12 items-center rounded-full bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408] transition duration-200 hover:-translate-y-px hover:bg-[#F0C98F]">
              Open exports
            </Link>
          </section>
        ) : null}

        {!loading && !error && posts.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {posts.map((post) => {
              const link = post.postUrl?.startsWith("https://") ? post.postUrl : null;
              return (
                <li key={post.id} className="rounded-[1.5rem] border border-[#272B31] bg-[#171A1E] p-5 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(24,24,27,0.05)]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#E7B66F]">Posted · numbers not retrieved</p>
                      <h2 className="mt-2 line-clamp-2 text-lg font-semibold tracking-tight">{post.caption || "Untitled export"}</h2>
                      <p className="mt-2 text-sm text-[#A4A9B1]">
                        {platformName(post.platform)} · {post.accountHandle} · {formatWhen(post.scheduledFor)}
                      </p>
                    </div>
                    {link ? (
                      <a href={link} className="inline-flex h-11 items-center rounded-full border border-[#272B31] px-4 text-sm font-semibold transition duration-200 hover:bg-[#171A1E]">
                        Open post
                      </a>
                    ) : (
                      <p className="text-sm text-[#A4A9B1]">No public link stored</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </AppShell>
  );
}
