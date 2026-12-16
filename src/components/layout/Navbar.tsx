"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X, ShoppingCart } from "lucide-react";
import { UserButton, useAuth } from "@clerk/nextjs";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/library", label: "Products" },
  { href: "/#how", label: "Features" },
  { href: "/pricing", label: "About" },
  { href: "/contact", label: "Support" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { isSignedIn } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5EDF4] bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 text-base font-bold tracking-tight text-[#0F172A] group">
          <div className="relative">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E293B] to-[#334155] text-sm font-bold text-white shadow-md group-hover:shadow-lg transition-shadow">
              A
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#3B82F6] rounded-full border-2 border-white"></div>
          </div>
          <span className="text-lg font-bold">AUTOUGC</span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link 
                key={link.href} 
                href={link.href} 
                className={`text-sm font-medium transition-colors ${
                  active 
                    ? "text-[#0F172A]" 
                    : "text-[#64748B] hover:text-[#0F172A]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-4 md:flex">
          <Link 
            href="/library" 
            aria-label="Search the library" 
            className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[#F8FAFB] transition-colors text-[#0F172A]"
          >
            <Search className="h-5 w-5" />
          </Link>
          
          {!isSignedIn ? (
            <>
              <Link 
                href="/sign-in" 
                className="text-sm font-medium text-[#0F172A] hover:text-[#3B82F6] transition-colors"
              >
                Sign in
              </Link>
              <Link 
                href="/sign-up" 
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#1E293B] px-6 text-sm font-semibold text-white hover:bg-[#0F172A] transition-all shadow-sm hover:shadow-md"
              >
                <ShoppingCart className="h-4 w-4" />
                Get Started
              </Link>
            </>
          ) : (
            <>
              <Link 
                href="/dashboard" 
                className="text-sm font-medium text-[#0F172A] hover:text-[#3B82F6] transition-colors"
              >
                Dashboard
              </Link>
              <UserButton 
                appearance={{ 
                  elements: { 
                    userButtonAvatarBox: "h-10 w-10 rounded-xl" 
                  } 
                }} 
              />
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button 
          type="button" 
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5EDF4] hover:bg-[#F8FAFB] transition-colors md:hidden" 
          aria-label={open ? "Close menu" : "Open menu"} 
          aria-expanded={open} 
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {open ? (
        <nav aria-label="Mobile" className="border-t border-[#E5EDF4] bg-white px-6 py-6 md:hidden">
          <div className="space-y-2">
            {LINKS.map((link) => (
              <Link 
                key={link.href} 
                href={link.href} 
                onClick={() => setOpen(false)} 
                className="block py-3 text-base font-medium text-[#0F172A] hover:text-[#3B82F6] transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-col gap-3">
            {!isSignedIn ? (
              <>
                <Link 
                  href="/sign-in" 
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl border border-[#E5EDF4] text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFB] transition-colors"
                >
                  Sign in
                </Link>
                <Link 
                  href="/sign-up" 
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#1E293B] text-sm font-semibold text-white hover:bg-[#0F172A] transition-colors shadow-sm"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Get Started
                </Link>
              </>
            ) : (
              <Link 
                href="/dashboard" 
                className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#1E293B] text-sm font-semibold text-white hover:bg-[#0F172A] transition-colors"
              >
                Dashboard
              </Link>
            )}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
