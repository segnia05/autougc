"use client";

import { useState } from "react";
import AppSidebar from "./AppSidebar";
import TopHeaderBar from "./TopHeaderBar";
import { X } from "lucide-react";

interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  brandName?: string;
  credits?: number;
  planTier?: string;
}

export default function AppShell({
  children,
  title,
  brandName,
  credits,
  planTier,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const effectiveBrand = brandName || "Workspace";

  return (
    <div className="flex min-h-screen bg-[#F4F8FC] text-[#0E1726]">
      <div className="hidden shrink-0 md:block">
        <AppSidebar brandName={effectiveBrand} credits={credits ?? 0} planTier={planTier} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeaderBar
          brandName={effectiveBrand}
          title={title}
          credits={credits}
          planTier={planTier}
          onOpenMenu={() => setMobileMenuOpen(true)}
        />
        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[#171717]/30"
            aria-label="Close navigation"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full w-72 max-w-[85vw] bg-[#F7F7F5] shadow-xl">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E7E4] bg-white"
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
            <AppSidebar brandName={effectiveBrand} credits={credits ?? 0} planTier={planTier} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
