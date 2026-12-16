/**
 * Settings Page
 * 
 * Account settings overview with navigation to billing and connections.
 */

"use client";

import { useUser } from "@clerk/nextjs";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/Card";

export default function SettingsPage() {
  const { user } = useUser();

  const displayName =
    user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : user?.firstName || "Account";

  const email = user?.emailAddresses[0]?.emailAddress || "";

  return (
    <DashboardLayout currentPage="settings">
      <div className="mx-auto w-full max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="heading-1">Account Settings</h1>
          <p className="mt-2 body-text-secondary">
            Manage your account, billing, and connected services.
          </p>
        </div>

        <div className="space-y-6">
          {/* Account info */}
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Your Tikreels account details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-small font-medium text-text-secondary">
                    Name
                  </label>
                  <p className="mt-1 text-body text-text-primary">{displayName}</p>
                </div>
                <div>
                  <label className="text-small font-medium text-text-secondary">
                    Email
                  </label>
                  <p className="mt-1 text-body text-text-primary">{email}</p>
                </div>
                <div className="pt-2">
                  <a
                    href="https://clerk.com/account"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-small text-brand-primary hover:underline"
                  >
                    Manage account in Clerk →
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Billing link */}
          <Card variant="interactive" hover>
            <a href="/settings/billing" className="block">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Billing & Membership</CardTitle>
                    <CardDescription>
                      Manage your plan, allowance, and release packs
                    </CardDescription>
                  </div>
                  <svg
                    className="h-5 w-5 text-text-tertiary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </CardHeader>
            </a>
          </Card>

          {/* Connections link */}
          <Card variant="interactive" hover>
            <a href="/settings/connections" className="block">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Connected Accounts</CardTitle>
                    <CardDescription>
                      Manage TikTok, Instagram, and other integrations
                    </CardDescription>
                  </div>
                  <svg
                    className="h-5 w-5 text-text-tertiary"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </CardHeader>
            </a>
          </Card>

          {/* Help & Support */}
          <Card>
            <CardHeader>
              <CardTitle>Help & Support</CardTitle>
              <CardDescription>Get help with Tikreels</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <a
                  href="/contact"
                  className="flex items-center gap-2 text-small text-brand-primary hover:underline"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Contact Support
                </a>
                <a
                  href="/privacy"
                  className="flex items-center gap-2 text-small text-brand-primary hover:underline"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  Privacy Policy
                </a>
                <a
                  href="/terms"
                  className="flex items-center gap-2 text-small text-brand-primary hover:underline"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Terms of Service
                </a>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
