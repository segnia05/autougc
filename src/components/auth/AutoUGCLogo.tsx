import React from "react";
import Link from "next/link";

interface AutoUGCLogoProps {
  className?: string;
  iconClassName?: string;
  textClassName?: string;
  href?: string;
}

export function AutoUGCLogo({
  className = "flex items-center gap-2.5",
  iconClassName = "text-xl font-light text-neutral-900 group-hover:rotate-45 transition-transform duration-300 select-none",
  textClassName = "text-xl font-medium tracking-tight text-neutral-900 font-serif",
  href = "/",
}: AutoUGCLogoProps) {
  const content = (
    <div className={className}>
      <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#E7B66F] text-[#1A1408]" aria-hidden="true">
        <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
      </span>
      <span className={textClassName}>Tikreels</span>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 rounded-lg inline-flex items-center"
        aria-label="Tikreels home"
      >
        {content}
      </Link>
    );
  }

  return content;
}

