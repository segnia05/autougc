/**
 * Public Header Component
 * 
 * Main navigation for editorial pages
 */

"use client";

import Link from "next/link";
import { useState } from "react";

export function PublicHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-sm border-b border-hairline">
      <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center transition-transform group-hover:scale-105 duration-state">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <span className="text-[20px] font-normal text-ink">tikreels.</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/library"
              className="text-body-sm text-body hover:text-ink transition-colors duration-state"
            >
              Library
            </Link>
            <Link
              href="/pricing"
              className="text-body-sm text-body hover:text-ink transition-colors duration-state"
            >
              Pricing
            </Link>
            <Link
              href="#how-it-works"
              className="text-body-sm text-body hover:text-ink transition-colors duration-state"
            >
              How it works
            </Link>
            <Link
              href="/projects"
              className="text-body-sm text-body hover:text-ink transition-colors duration-state"
            >
              Projects
            </Link>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center">
            <Link
              href="/dashboard"
              className="px-6 py-2 bg-ink text-white rounded-pill text-body-sm font-medium hover:bg-opacity-90 transition-all duration-state"
            >
              Open dashboard
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 hover:bg-raised rounded-card transition-colors duration-state"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg className="w-6 h-6 text-ink" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6 text-ink" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-hairline">
            <nav className="flex flex-col gap-4">
              <Link href="/library" className="text-body text-body hover:text-ink transition-colors" onClick={() => setMobileMenuOpen(false)}>
                Library
              </Link>
              <Link href="/pricing" className="text-body text-body hover:text-ink transition-colors" onClick={() => setMobileMenuOpen(false)}>
                Pricing
              </Link>
              <Link href="#how-it-works" className="text-body text-body hover:text-ink transition-colors" onClick={() => setMobileMenuOpen(false)}>
                How it works
              </Link>
              <Link href="/projects" className="text-body text-body hover:text-ink transition-colors" onClick={() => setMobileMenuOpen(false)}>
                Projects
              </Link>
              <div className="pt-4 border-t border-hairline">
                <Link href="/dashboard" className="block w-full px-6 py-2 bg-ink text-white rounded-pill text-body-sm text-center font-medium">
                  Open dashboard
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
