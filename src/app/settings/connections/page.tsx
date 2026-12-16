/**
 * Connected Accounts Page
 * 
 * Manage TikTok, Instagram, and other social platform connections.
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface SocialAccount {
  id: string;
  platform: "tiktok" | "instagram" | "youtube";
  accountHandle: string;
  connectedAt: string;
  isActive: boolean;
}

export default function ConnectionsPage() {
  const [loading, setLoading] = useState(true);
  const [accounts, setAccounts] = useState<SocialAccount[]>([]);

  useEffect(() => {
    fetch("/api/v1/dashboard")
      .then((res) => res.json())
      .then((data) => {
        setAccounts(data.socialAccounts || []);
      })
      .catch(() => {
        // Handle error silently
      })
      .finally(() => setLoading(false));
  }, []);

  const connect = (platform: "tiktok" | "instagram") => {
    const returnTo = window.location.pathname;
    window.location.assign(
      `/api/v1/social/connect/${platform}?return=${encodeURIComponent(returnTo)}`
    );
  };

  const getPlatformInfo = (platform: string) => {
    switch (platform) {
      case "tiktok":
        return {
          name: "TikTok",
          icon: "🎵",
          color: "text-[#000000]",
          description: "Publish videos directly to TikTok",
        };
      case "instagram":
        return {
          name: "Instagram",
          icon: "📸",
          color: "text-[#E4405F]",
          description: "Publish videos to Instagram Reels",
        };
      default:
        return {
          name: platform,
          icon: "🔗",
          color: "text-text-primary",
          description: "Connected account",
        };
    }
  };

  if (loading) {
    return (
      <DashboardLayout currentPage="settings">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-8 animate-pulse">
            <div className="h-10 w-64 bg-surface-subtle rounded mb-2" />
            <div className="h-5 w-96 bg-surface-subtle rounded" />
          </div>
          <div className="space-y-4">
            <div className="card h-32" />
            <div className="card h-32" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout currentPage="settings">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/settings"
            className="inline-flex items-center gap-2 text-small text-text-secondary hover:text-text-primary mb-4"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Settings
          </Link>
          <h1 className="heading-1">Connected Accounts</h1>
          <p className="mt-2 body-text-secondary">
            Connect social platforms to publish videos directly from Tikreels.
          </p>
        </div>

        <div className="space-y-6">
          {/* TikTok */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-2xl">
                    🎵
                  </div>
                  <div>
                    <h3 className="text-body font-semibold text-text-primary">TikTok</h3>
                    <p className="mt-1 text-small text-text-secondary">
                      Publish videos directly to TikTok
                    </p>
                    {accounts.find((a) => a.platform === "tiktok") && (
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="success">Connected</Badge>
                        <span className="text-caption text-text-secondary">
                          @{accounts.find((a) => a.platform === "tiktok")?.accountHandle}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant={accounts.find((a) => a.platform === "tiktok") ? "secondary" : "primary"}
                  size="md"
                  onClick={() => connect("tiktok")}
                >
                  {accounts.find((a) => a.platform === "tiktok") ? "Reconnect" : "Connect"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Instagram */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-2xl">
                    📸
                  </div>
                  <div>
                    <h3 className="text-body font-semibold text-text-primary">Instagram</h3>
                    <p className="mt-1 text-small text-text-secondary">
                      Publish videos to Instagram Reels
                    </p>
                    {accounts.find((a) => a.platform === "instagram") && (
                      <div className="mt-2 flex items-center gap-2">
                        <Badge variant="success">Connected</Badge>
                        <span className="text-caption text-text-secondary">
                          @{accounts.find((a) => a.platform === "instagram")?.accountHandle}
                        </span>
                      </div>
                    )}
                    <p className="mt-2 text-caption text-warning-dark">
                      Requires Business Account linked to Facebook Page
                    </p>
                  </div>
                </div>
                <Button
                  variant={accounts.find((a) => a.platform === "instagram") ? "secondary" : "primary"}
                  size="md"
                  onClick={() => connect("instagram")}
                >
                  {accounts.find((a) => a.platform === "instagram") ? "Reconnect" : "Connect"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Info card */}
          <Card>
            <CardHeader>
              <CardTitle>About Connected Accounts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-small text-text-secondary">
                <p>
                  • Connected accounts let you publish videos directly from the Studio export flow
                </p>
                <p>
                  • Publishing consumes your weekly allowance (shared with exports)
                </p>
                <p>
                  • You can disconnect accounts anytime from this page
                </p>
                <p>
                  • Account credentials are stored securely and never shared
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
