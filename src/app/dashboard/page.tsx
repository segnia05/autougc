"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  formatRelativeDate,
  formatResetDate,
  formatPublishStatus,
  formatPlatform,
  calculateAllowancePercentage,
  getAllowanceStatusColor,
  formatCaption,
  getPlanBadge,
  formatCurrency,
} from "@/lib/dashboard/helpers";

type DashboardData = {
  plan: {
    type: "lifetime" | "monthly" | "none";
    status: string;
    title: string;
    description: string;
    amount?: number;
    currency?: string;
    purchasedAt?: string;
    renewalDate?: string;
  };
  allowance: {
    remaining: number;
    limit: number;
    used: number;
    weekKey: string;
    resetDate: string;
  };
  library: {
    hasLaunchLibrary: boolean;
    hasSubscriberLibrary: boolean;
    purchasedPacks: Array<{
      batchId: string;
      title: string;
      assetCount: number;
      purchasedAt: string;
      amount: number;
    }>;
    availablePacks: Array<{
      batchId: string;
      title: string;
      assetCount: number;
      amount: number;
    }>;
  };
  socialAccounts: Array<{
    id: string;
    platform: "tiktok" | "instagram" | "youtube";
    accountHandle: string;
    connectedAt: string;
    isActive: boolean;
  }>;
  publishingHistory: Array<{
    id: string;
    videoId: string;
    platform: "tiktok" | "instagram";
    accountHandle: string;
    caption: string;
    scheduledFor: string;
    publishStatus: string;
    postUrl?: string;
  }>;
  projects: Array<{
    id: string;
    title: string;
    createdAt: string;
  }>;
};

function formatWhen(iso: string): string {
  return new Intl.DateTimeFormat("en", { 
    month: "short", 
    day: "numeric", 
    hour: "numeric", 
    minute: "2-digit" 
  }).format(new Date(iso));
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DashboardData | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    // Use new unified dashboard API
    const response = await fetch("/api/v1/dashboard");
    
    if (!response.ok) {
      throw new Error(
        response.status === 401 
          ? "Sign in to see your dashboard." 
          : "Dashboard could not be loaded."
      );
    }

    const dashboardData = await response.json();
    setData(dashboardData);
  }, []);

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const social = query.get("social");
    const platform = query.get("platform") || "That platform";
    
    if (social === "unavailable") {
      setSocialNotice(`${platform} posting is not configured.`);
    } else if (social === "not_saved") {
      setSocialNotice("Account signed in but could not be saved.");
    } else if (social === "no_business_account") {
      setSocialNotice("Instagram requires a Business Account. Please convert your account and link it to a Facebook Page.");
    } else if (query.get("connected") === "true") {
      const handle = query.get("handle");
      setSocialNotice(handle ? `${handle} connected successfully!` : "Account connected.");
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    
    load()
      .catch((loadError) => {
        if (!ignore) {
          setError(
            loadError instanceof Error 
              ? loadError.message 
              : "Dashboard could not be loaded."
          );
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    
    return () => {
      ignore = true;
    };
  }, [load]);

  function connect(platform: "tiktok" | "instagram") {
    const returnTo = `${window.location.pathname}${window.location.search}`;
    window.location.assign(
      `/api/v1/social/connect/${platform}?return=${encodeURIComponent(returnTo)}`
    );
  }

  if (loading) {
    return (
      <DashboardLayout currentPage="dashboard">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
          <div className="animate-pulse space-y-6">
            <div className="h-20 rounded-card-lg bg-surface-subtle" />
            <div className="h-40 rounded-card-lg bg-surface-subtle" />
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="h-60 rounded-card-lg bg-surface-subtle" />
              <div className="h-60 rounded-card-lg bg-surface-subtle" />
            </div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !data) {
    return (
      <DashboardLayout currentPage="dashboard">
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
          <div className="rounded-card border border-error/30 bg-error-light px-6 py-4">
            <p className="text-small text-error-dark">{error || "Failed to load dashboard"}</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const { plan, allowance, library, socialAccounts, publishingHistory } = data;
  const planBadge = getPlanBadge(plan.type);
  const allowancePercentage = calculateAllowancePercentage(allowance.used, allowance.limit);
  const allowanceColor = getAllowanceStatusColor(allowancePercentage);

  return (
    <DashboardLayout currentPage="dashboard">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
        {/* Header */}
        <section className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-4xl font-medium tracking-tight">Welcome back</h2>
            <p className="mt-3 text-sm leading-6 text-[#A4A9B1]">
              {plan.type === "none" 
                ? "Get started with a Lifetime or Monthly plan" 
                : "Your reaction library is ready"}
            </p>
          </div>
          <div className="flex gap-3">
            <Link 
              href="/library" 
              className="inline-flex h-11 items-center rounded-full bg-[#E7B66F] px-5 text-sm font-semibold text-[#1A1408] hover:bg-[#F0C98F]"
            >
              Browse Library
            </Link>
            {plan.type === "none" && (
              <Link 
                href="/pricing" 
                className="inline-flex h-11 items-center rounded-lg border border-[#272B31] px-4 text-sm font-medium hover:bg-[#171A1E]"
              >
                View Plans
              </Link>
            )}
          </div>
        </section>

        {/* Social Notice */}
        {socialNotice && (
          <div className="rounded-xl border border-[#272B31] bg-[#171A1E] px-4 py-3 text-sm" role="status">
            {socialNotice}
          </div>
        )}

        {/* Plan Overview Card */}
        <section className="rounded-2xl border border-[#272B31] bg-[#171A1E] p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">{planBadge.icon}</span>
                <h3 className="text-xl font-semibold">{plan.title}</h3>
              </div>
              <p className="mt-1 text-sm text-[#A4A9B1]">{plan.description}</p>
              {plan.amount && (
                <p className="mt-2 text-lg font-medium">
                  {formatCurrency(plan.amount, plan.currency)}
                </p>
              )}
            </div>
            {plan.type !== "none" && (
              <Link
                href="/pricing"
                className="inline-flex h-10 items-center rounded-lg border border-[#272B31] px-4 text-sm font-medium hover:bg-[#171A1E]"
              >
                Manage Plan
              </Link>
            )}
          </div>
        </section>

        {/* Weekly Allowance Card */}
        {plan.type !== "none" && (
          <section className="rounded-2xl border border-[#272B31] bg-[#171A1E] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Weekly Publishing Allowance</h3>
              <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#A4A9B1]">
                {allowance.weekKey}
              </span>
            </div>
            
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-5xl font-medium tabular-nums">{allowance.remaining}</span>
              <span className="text-lg text-[#A4A9B1]">/ {allowance.limit} remaining</span>
            </div>
            
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#272B31]">
              <div 
                className={`h-full transition-all ${allowanceColor}`}
                style={{ width: `${allowancePercentage}%` }} 
              />
            </div>
            
            <p className="mt-3 text-sm text-[#A4A9B1]">
              {allowance.used} used · Resets {formatResetDate(new Date(allowance.resetDate))}
            </p>
            
            <div className="mt-4 rounded-lg border border-[#3A3328] bg-[#17140F] px-4 py-3">
              <p className="text-sm text-[#F0C98F]">
                Export and a later publish of that same video count as one use.
              </p>
            </div>
          </section>
        )}

        {/* Library Access Card */}
        {plan.type !== "none" && (
          <section className="rounded-2xl border border-[#272B31] bg-[#171A1E] p-6">
            <h3 className="text-lg font-medium">Your Library Access</h3>
            
            <div className="mt-4 space-y-3">
              {/* Launch Library */}
              <div className="flex items-center gap-3 rounded-lg bg-[#171A1E] p-3">
                <span className={`text-xs font-semibold uppercase tracking-[0.12em] ${library.hasLaunchLibrary ? "text-[#7DCEA0]" : "text-[#747B85]"}`}>{library.hasLaunchLibrary ? "Open" : "Locked"}</span>
                <div className="flex-1">
                  <p className="font-medium">Launch Library</p>
                  <p className="text-sm text-[#A4A9B1]">Opens as clips are published</p>
                </div>
              </div>

              {/* Subscriber Library */}
              <div className="flex items-center gap-3 rounded-lg bg-[#171A1E] p-3">
                <span className={`text-xs font-semibold uppercase tracking-[0.12em] ${library.hasSubscriberLibrary ? "text-[#7DCEA0]" : "text-[#747B85]"}`}>{library.hasSubscriberLibrary ? "Open" : "Locked"}</span>
                <div className="flex-1">
                  <p className="font-medium">Subscriber Library</p>
                  <p className="text-sm text-[#A4A9B1]">
                    {library.hasSubscriberLibrary ? "Open while Monthly is active" : "Requires an active Monthly plan"}
                  </p>
                </div>
              </div>

              {/* Purchased Packs */}
              {library.purchasedPacks.length > 0 && (
                <div className="mt-4 pt-4 border-t border-[#272B31]">
                  <p className="font-medium mb-3">
                    Content Packs ({library.purchasedPacks.length})
                  </p>
                  {library.purchasedPacks.map(pack => (
                    <div 
                      key={pack.batchId} 
                      className="flex items-center justify-between rounded-lg bg-[#171A1E] p-3 mb-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7DCEA0]">Owned</span>
                        <div>
                          <p className="text-sm font-medium">{pack.title}</p>
                          <p className="text-xs text-[#A4A9B1]">
                            {pack.assetCount} clips · ${pack.amount}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-[#A3A3A3]">
                        {formatRelativeDate(new Date(pack.purchasedAt))}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Available Packs */}
              {library.availablePacks.length > 0 && plan.type === "lifetime" && (
                <div className="mt-4 pt-4 border-t border-[#272B31]">
                  <p className="font-medium mb-3">Available for Purchase</p>
                  {library.availablePacks.map(pack => (
                    <div 
                      key={pack.batchId}
                      className="flex items-center justify-between rounded-lg border border-[#272B31] p-3 mb-2"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#A4A9B1]">Pack</span>
                        <div>
                          <p className="text-sm font-medium">{pack.title}</p>
                          <p className="text-xs text-[#A4A9B1]">{pack.assetCount} clips</p>
                        </div>
                      </div>
                      <Link
                        href="/pricing"
                        className="inline-flex h-8 items-center rounded-full bg-[#E7B66F] px-3 text-xs font-semibold text-[#1A1408] hover:bg-[#F0C98F]"
                      >
                        ${pack.amount}
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <Link
              href="/library"
              className="mt-4 inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#272B31] text-sm font-medium hover:bg-[#171A1E]"
            >
              Browse Library
            </Link>
          </section>
        )}

        {/* Two Column Grid */}
        <section className="grid gap-4 lg:grid-cols-2">
          {/* Connected Accounts Card */}
          <div className="rounded-2xl border border-[#272B31] p-6">
            <h3 className="text-lg font-medium">Connected Accounts</h3>
            
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => connect("tiktok")}
                className="h-10 rounded-full bg-[#E7B66F] px-4 text-xs font-semibold text-[#1A1408] hover:bg-[#F0C98F]"
              >
                Connect TikTok
              </button>
              <button
                type="button"
                onClick={() => connect("instagram")}
                className="h-10 rounded-lg border border-[#272B31] px-3 text-xs font-medium hover:bg-[#171A1E]"
              >
                Connect Instagram
              </button>
            </div>

            {socialAccounts.length === 0 ? (
              <p className="mt-6 text-sm text-[#A4A9B1]">
                No accounts connected yet. Connect TikTok or Instagram to publish directly.
              </p>
            ) : (
              <ul className="mt-4 space-y-2">
                {socialAccounts.map((account) => {
                  const platform = formatPlatform(account.platform);
                  return (
                    <li
                      key={account.id}
                      className="flex items-center justify-between rounded-lg bg-[#171A1E] px-4 py-3"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{platform.icon}</span>
                        <div>
                          <p className="text-sm font-medium">{platform.name}</p>
                          <p className="text-xs text-[#A4A9B1]">{account.accountHandle}</p>
                        </div>
                      </div>
                      <span className="text-xs text-[#A3A3A3]">
                        {formatRelativeDate(new Date(account.connectedAt))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Publishing History Card */}
          <div className="rounded-2xl border border-[#272B31] p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium">Publishing History</h3>
              {publishingHistory.length > 0 && (
                <span className="text-xs text-[#A4A9B1]">Last 50</span>
              )}
            </div>

            {publishingHistory.length === 0 ? (
              <p className="mt-6 text-sm text-[#A4A9B1]">
                Nothing published yet. Export a video and publish it to TikTok or Instagram.
              </p>
            ) : (
              <ol className="mt-4 space-y-3 max-h-80 overflow-y-auto">
                {publishingHistory.slice(0, 10).map((post) => {
                  const status = formatPublishStatus(post.publishStatus);
                  const platform = formatPlatform(post.platform);
                  
                  return (
                    <li key={post.id} className="rounded-lg bg-[#171A1E] px-4 py-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span>{platform.icon}</span>
                          <span className="text-xs font-medium">{status.icon} {status.label}</span>
                        </div>
                        <time className="text-xs text-[#A3A3A3]" dateTime={post.scheduledFor}>
                          {formatWhen(post.scheduledFor)}
                        </time>
                      </div>
                      <p className="mt-2 line-clamp-1 text-sm">
                        {formatCaption(post.caption, 60)}
                      </p>
                      {post.postUrl && (
                        <a
                          href={post.postUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex text-xs text-[#E7B66F] hover:underline"
                        >
                          View Post →
                        </a>
                      )}
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </section>

        {/* No Plan CTA */}
        {plan.type === "none" && (
          <section className="rounded-2xl border-2 border-dashed border-[#272B31] p-8 text-center">
            <div className="mx-auto max-w-md">
              <h3 className="mt-4 text-xl font-semibold">Start with a plan</h3>
              <p className="mt-2 text-sm text-[#A4A9B1]">
                Lifetime or Monthly opens the library. Export from Studio, then publish when a platform is connected.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <Link
                  href="/pricing"
                  className="inline-flex h-11 items-center justify-center rounded-full bg-[#E7B66F] px-6 text-sm font-semibold text-[#1A1408] hover:bg-[#F0C98F]"
                >
                  Lifetime · $149.99
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-[#272B31] px-6 text-sm font-medium hover:bg-[#171A1E]"
                >
                  Monthly · $50/mo
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
