"use client";

import React, { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";

interface AuthSplitLayoutProps {
  mode: "sign-in" | "sign-up";
}

export function AuthSplitLayout({ mode }: AuthSplitLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#0B0C0E] text-[#F5F6F7]">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center text-sm text-[var(--text-muted)]">
            Loading account
          </div>
        }
      >
        <AuthForm mode={mode} />
      </Suspense>
    </div>
  );
}
