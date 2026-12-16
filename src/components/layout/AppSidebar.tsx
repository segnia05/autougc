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
    <aside className="sticky top-0 flex h-screen w-60 flex-col border-r border-[#E7E7E4] bg-white p-4">
      <Link href="/" className="px-2 text-sm font-medium tracking-tight">AutoUGC</Link>
      <Link href="/library" className="mx-2 mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#121A2B] text-sm font-medium text-white hover:bg-[#0B1220]">Create a video</Link>
      <nav className="mt-6 flex-1 space-y-6" aria-label="Workspace">
        {groups.map(([title, items]) => (
          <div key={title}>
            <p className="px-3 text-[11px] font-medium uppercase tracking-[0.12em] text-[#A3A3A3]">{title}</p>
            <div className="mt-2 space-y-1">
              {items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <Link key={item.href} href={item.href} className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm ${active ? "bg-[#EAF3FB] font-medium text-[#171717]" : "text-[#737373] hover:bg-[#F7F7F5] hover:text-[#171717]"}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <p className="px-3 text-xs tabular-nums text-[#737373]">{credits} left this week{max > 0 ? ` of ${max}` : ""}</p>
    </aside>
  );
}
