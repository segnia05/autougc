"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, FolderOpen, LayoutDashboard, Library, Settings, Video } from "lucide-react";

const MAIN = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Reaction library", href: "/library", icon: Library },
  { label: "Studio", href: "/studio", icon: Clapperboard },
  { label: "My projects", href: "/projects", icon: FolderOpen },
];

const ACCOUNT = [
  { label: "Usage and plan", href: "/pricing", icon: Video },
  { label: "Settings", href: "/settings", icon: Settings },
];

function planAllowance(planTier: string): number {
  if (planTier === "lifetime") return 50;
  if (planTier === "monthly") return 100;
  return 0;
}

export default function AppSidebar({ credits = 0, planTier = "free" }: { brandName?: string; credits?: number; planTier?: string }) {
  const pathname = usePathname();
  const max = planAllowance(planTier);
  const groups = [["Main", MAIN], ["Account", ACCOUNT]] as const;

  return (
    <aside className="sticky top-0 flex h-screen w-60 flex-col border-r border-[#272B31] bg-[#111316] p-4 text-[#F5F6F7]">
      <Link href="/" className="flex items-center gap-2.5 px-2 text-sm font-semibold tracking-tight">
        <span className="grid h-8 w-8 place-items-center rounded-[8px] bg-[#E7B66F] text-[#1A1408]">
          <svg className="ml-0.5 h-3.5 w-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
        </span>
        Tikreels
      </Link>
      <Link href="/library" className="mx-2 mt-5 inline-flex h-10 items-center justify-center rounded-full bg-[#E7B66F] text-sm font-semibold text-[#1A1408] hover:bg-[#F0C98F]">Open library</Link>
      <nav className="mt-6 flex-1 space-y-6" aria-label="Workspace">
        {groups.map(([title, items]) => (
          <div key={title}>
            <p className="px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#747B85]">{title}</p>
            <div className="mt-2 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link key={item.href} href={item.href} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${active ? "bg-[#E7B66F] font-medium text-[#1A1408]" : "text-[#A4A9B1] hover:bg-[#1D2126] hover:text-[#F5F6F7]"}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <p className="px-3 text-xs tabular-nums text-[#A4A9B1]">{credits} left this week{max > 0 ? ` of ${max}` : ""}</p>
    </aside>
  );
}
