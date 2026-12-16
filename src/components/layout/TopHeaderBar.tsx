"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { UserButton } from "@clerk/nextjs";

interface TopHeaderBarProps {
  brandName?: string;
  credits?: number;
  planTier?: string;
  title?: string;
  onOpenMenu?: () => void;
}

export default function TopHeaderBar({
  credits = 0,
  planTier = "free",
  title,
  onOpenMenu,
}: TopHeaderBarProps) {
  useEffect(() => {
    localStorage.setItem("autougc_credits", String(credits));
  }, [credits]);

  const planLabel = planTier.charAt(0).toUpperCase() + planTier.slice(1);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E7E7E4] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        {onOpenMenu ? (
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E7E4] bg-white md:hidden"
            aria-label="Open navigation"
          >
            <Menu className="h-4 w-4" />
          </button>
        ) : null}
        <h1 className="truncate text-sm font-semibold tracking-tight">{title || "Home"}</h1>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <p className="hidden text-sm text-[#737373] md:block">
          {planLabel}
          <span className="mx-2 text-[#D4D4D0]">/</span>
          {credits} left this week
        </p>
        <Link href="/pricing" className="hidden text-sm font-medium sm:inline">
          Plans
        </Link>
        <Link href="/studio" className="inline-flex h-9 items-center rounded-full bg-[#171717] px-4 text-sm font-semibold text-white">
          Studio
        </Link>
        <UserButton appearance={{ elements: { userButtonAvatarBox: "h-8 w-8" } }} />
      </div>
    </header>
  );
}
