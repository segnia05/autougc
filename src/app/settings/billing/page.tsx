/**
 * Billing Settings Page
 * 
 * Manage membership, view allowance, and purchase release packs.
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

interface BillingData {
  plan: {
    type: "lifetime" | "monthly" | "none";
    status: string;
    title: string;
    amount?: number;
    currency?: string;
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
}

export default function BillingPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<BillingData | null>(null);

  useEffect(() => {
    fetch("/api/v1/dashboard")
      .then((res) => res.json())
      .then((dashboardData) => {
        setData(dashboardData);
      })
      .catch(() => {
        // Handle error silently
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout currentPage="settings">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-8 animate-pulse">
            <div className="h-10 w-64 bg-surface-subtle rounded mb-2" />
            <div className="h-5 w-96 bg-surface-subtle rounded" />
          </div>
          <div className="space-y-6">
            <div className="card h-40" />
            <div className="card h-60" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout currentPage="settings">
        <div className="mx-auto w-full max-w-4xl">
          <p>Failed to load billing information</p>
        </div>
      </DashboardLayout>
    );
  }

  const { plan, allowance, library } = data;
  const percentage = allowance.limit > 0 ? (allowance.used / allowance.limit) * 100 : 0;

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
          <h1 className="heading-1">Billing & Membership</h1>
          <p className="mt-2 body-text-secondary">
            Manage your plan, allowance, and release packs.
          </p>
        </div>

        <div className="space-y-6">
          {/* Current plan */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Current Plan</CardTitle>
                  <CardDescription>{plan.status}</CardDescription>
                </div>
                <Badge variant={plan.type === "lifetime" ? "lifetime" : plan.type === "monthly" ? "monthly" : "default"}>
                  {plan.type === "lifetime" ? "Lifetime" : plan.type === "monthly" ? "Monthly" : "No Plan"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="text-body font-semibold text-text-primary">
                    {plan.title}
                  </h3>
                  {plan.amount && (
                    <p className="mt-1 text-h3 font-semibold text-brand-primary">
                      ${plan.amount}
                      {plan.type === "monthly" && <span className="text-body text-text-secondary">/month</span>}
                    </p>
                  )}
                </div>

                {plan.type !== "none" && (
                  <Button variant="secondary" size="md">
                    Manage Subscription
                  </Button>
                )}

                {plan.type === "none" && (
                  <div>
                    <p className="text-small text-text-secondary mb-3">
                      Choose a plan to unlock the reaction library
                    </p>
                    <Button variant="primary" size="md">
                      <a href="/pricing">View Pricing</a>
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Weekly allowance */}
          {plan.type !== "none" && (
            <Card>
              <CardHeader>
                <CardTitle>Weekly Publishing Allowance</CardTitle>
                <CardDescription>
                  Export and publish videos (shared allowance)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-h1 font-semibold tabular-nums text-text-primary">
                        {allowance.remaining}
                      </span>
                      <span className="text-body text-text-secondary">
                        / {allowance.limit} remaining
                      </span>
                    </div>
                    <p className="mt-2 text-small text-text-secondary">
                      {allowance.used} used this week · Resets in a few days
                    </p>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      className={`h-full transition-all ${
                        percentage >= 95
                          ? "bg-error"
                          : percentage >= 80
                          ? "bg-warning"
                          : "bg-success"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="rounded-card bg-info-light border border-info p-4">
                    <p className="text-small text-info-dark">
                      <strong>Shared Allowance:</strong> Export + publish to TikTok + Instagram = 1 use total (not 3).
                      Saving projects doesn't consume allowance.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Purchased packs */}
          {library.purchasedPacks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Release Packs</CardTitle>
                <CardDescription>Your purchased content packs</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {library.purchasedPacks.map((pack) => (
                    <div
                      key={pack.batchId}
                      className="flex items-center justify-between p-3 rounded-control bg-surface-subtle"
                    >
                      <div>
                        <p className="text-small font-semibold text-text-primary">
                          {pack.title}
                        </p>
                        <p className="text-caption text-text-secondary">
                          {pack.assetCount} videos · ${pack.amount}
                        </p>
                      </div>
                      <Badge variant="success">Owned</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Available packs */}
          {library.availablePacks.length > 0 && plan.type === "lifetime" && (
            <Card>
              <CardHeader>
                <CardTitle>Available Release Packs</CardTitle>
                <CardDescription>Unlock new content permanently</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {library.availablePacks.map((pack) => (
                    <div
                      key={pack.batchId}
                      className="flex items-center justify-between p-3 rounded-control border border-border-default"
                    >
                      <div>
                        <p className="text-small font-semibold text-text-primary">
                          {pack.title}
                        </p>
                        <p className="text-caption text-text-secondary">
                          {pack.assetCount} videos
                        </p>
                      </div>
                      <Button variant="primary" size="sm">
                        ${pack.amount}
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
