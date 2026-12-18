"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navItems } from "@/lib/marketing/navigation";

function active(pathname: string, href: string) {
  if (href.startsWith("/#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#272B31] bg-[#111316]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 md:px-7 lg:px-10 xl:px-14">
        <Link href="/" className="flex items-center gap-2.5 text-[#F5F6F7]" onClick={() => setOpen(false)}>
          <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#E7B66F] text-[#1A1408]">
            <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Tikreels</span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex" aria-label="Primary">
          {navItems.map((item) => {
            const on = active(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`border-b pb-1 text-[13.5px] font-medium ${on ? "border-[#E7B66F] text-[#F5F6F7]" : "border-transparent text-[#A4A9B1] hover:text-[#F5F6F7]"}`}
                aria-current={on ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link href="/sign-in" className="rounded-full border border-[#3A4048] px-4 py-2 text-[13.5px] font-medium text-[#F5F6F7] hover:bg-[#1D2126]">
            Sign In
          </Link>
          <Link href="/sign-up" className="rounded-full bg-[#E7B66F] px-4 py-2 text-[13.5px] font-semibold text-[#1A1408] hover:bg-[#F0C98F]">
            Get Started
          </Link>
        </div>

        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-[10px] border border-[#272B31] text-[#F5F6F7] lg:hidden"
          aria-expanded={open}
          aria-controls="marketing-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open ? (
        <nav id="marketing-menu" className="border-t border-[#272B31] bg-[#111316] px-5 py-4 lg:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-[10px] px-3 py-3 text-sm text-[#F5F6F7] hover:bg-[#1D2126]" onClick={() => setOpen(false)}>
                {item.label}
              </Link>
            ))}
            <Link href="/sign-in" className="mt-2 rounded-[10px] border border-[#272B31] px-3 py-3 text-center text-sm" onClick={() => setOpen(false)}>
              Sign In
            </Link>
            <Link href="/sign-up" className="rounded-[10px] bg-[#E7B66F] px-3 py-3 text-center text-sm font-semibold text-[#1A1408]" onClick={() => setOpen(false)}>
              Get Started
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
