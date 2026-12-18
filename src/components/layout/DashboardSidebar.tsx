/**
 * Dashboard Sidebar
 * 
 * Main navigation sidebar for authenticated app.
 * Shows on desktop, slides in on mobile.
 */

"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface DashboardSidebarProps {
  currentPage: "dashboard" | "library" | "studio" | "projects" | "settings";
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  {
    id: "dashboard" as const,
    label: "Dashboard",
    href: "/dashboard",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
  {
    id: "library" as const,
    label: "Library",
    href: "/library",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
      </svg>
    ),
  },
  {
    id: "projects" as const,
    label: "Projects",
    href: "/projects",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    id: "settings" as const,
    label: "Settings",
    href: "/settings",
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export function DashboardSidebar({ currentPage, isOpen, onClose }: DashboardSidebarProps) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-[#272B31] bg-[#111316] text-[#F5F6F7] lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-[#272B31] px-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#E7B66F] text-[#1A1408]">
              <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
            <span className="text-[15px] font-semibold text-[#F5F6F7]">Tikreels</span>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-button px-3 py-2 text-small font-medium transition-base",
                  isActive
                    ? "bg-[#E7B66F] text-[#1A1408]"
                    : "text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7]"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer links */}
        <div className="border-t border-border-default p-4 space-y-1">
          <a
            href="/pricing"
            className="flex items-center gap-2 rounded-button px-3 py-2 text-small text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7] transition-base"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Pricing
          </a>
          <a
            href="/contact"
            className="flex items-center gap-2 rounded-button px-3 py-2 text-small text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7] transition-base"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Help
          </a>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-[#272B31] bg-[#111316] text-[#F5F6F7] transition-transform duration-300 lg:hidden",
          isOpen ? "flex translate-x-0" : "flex -translate-x-full"
        )}
      >
        {/* Logo and close button */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-border-default">
          <Link href="/dashboard" className="flex items-center gap-2" onClick={onClose}>
            <span className="text-h3 font-semibold text-brand-primary">Tikreels</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[10px] p-2 text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7]"
            aria-label="Close menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 rounded-button px-3 py-2 text-small font-medium transition-base",
                  isActive
                    ? "bg-[#E7B66F] text-[#1A1408]"
                    : "text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7]"
                )}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer links */}
        <div className="border-t border-border-default p-4 space-y-1">
          <a
            href="/pricing"
            onClick={onClose}
            className="flex items-center gap-2 rounded-button px-3 py-2 text-small text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7] transition-base"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Pricing
          </a>
          <a
            href="/contact"
            onClick={onClose}
            className="flex items-center gap-2 rounded-button px-3 py-2 text-small text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7] transition-base"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            Help
          </a>
        </div>
      </aside>
    </>
  );
}
