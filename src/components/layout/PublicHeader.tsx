"use client";

import Link from "next/link";
import { useState } from "react";

const links = [
  { href: "/library", label: "Library" },
  { href: "/pricing", label: "Pricing" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/projects", label: "Projects" },
];

export function PublicHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-paper/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-container items-center justify-between px-4 md:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 text-ink">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white">
            <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-[22px] font-medium tracking-[-0.03em]">tikreels<span className="text-terracotta">.</span></span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-[15px] text-body transition-colors hover:text-ink">
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/dashboard" className="hidden rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3A342F] md:inline-flex">
          Open dashboard
        </Link>

        <button
          type="button"
          className="rounded-full p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open ? (
        <nav id="mobile-nav" className="border-t border-hairline px-4 py-4 md:hidden" aria-label="Mobile">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="py-1 text-[15px] text-ink" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}
            <Link href="/dashboard" className="mt-2 rounded-full bg-ink px-5 py-2.5 text-center text-sm font-medium text-white" onClick={() => setOpen(false)}>
              Open dashboard
            </Link>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
