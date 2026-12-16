import Link from "next/link";
import { CookiePreferencesFooterButton } from "@/components/compliance/CookiePreferencesFooterButton";
import { Mail, MessageCircle, Share2, Globe } from "lucide-react";

const GROUPS = [
  { 
    title: "Product", 
    links: [
      { href: "/library", label: "Library" }, 
      { href: "/pricing", label: "Pricing" }, 
      { href: "/studio", label: "Studio" },
      { href: "/templates", label: "Templates" }
    ] 
  },
  { 
    title: "Company", 
    links: [
      { href: "/blog", label: "Blog" }, 
      { href: "/contact", label: "Support" },
      { href: "/careers", label: "Careers" },
      { href: "/about", label: "About Us" }
    ] 
  },
  { 
    title: "Legal", 
    links: [
      { href: "/privacy", label: "Privacy" }, 
      { href: "/terms", label: "Terms" }, 
      { href: "/cookies", label: "Cookies" }
    ] 
  },
];

const SOCIAL_LINKS = [
  { href: "mailto:contact@autougc.com", label: "Email", icon: Mail },
  { href: "/contact", label: "Support", icon: MessageCircle },
  { href: "/blog", label: "Blog", icon: Globe },
  { href: "/contact", label: "Connect", icon: Share2 },
];

export function Footer() {
  return (
    <footer className="border-t border-[#E5EDF4] bg-white">
      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-16">
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E293B] to-[#334155] text-base font-bold text-white shadow-md">
                  A
                </div>
                <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#3B82F6] rounded-full border-2 border-white"></div>
              </div>
              <span className="text-xl font-bold text-[#0F172A]">AUTOUGC</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#64748B] max-w-sm">
              Reaction clips, a powerful studio, and finished videos you can download or post. Built for content creators who post consistently.
            </p>
            
            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;
                return (
                  <Link
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F8FAFB] text-[#64748B] hover:bg-[#3B82F6] hover:text-white transition-all"
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Link Groups */}
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="text-sm font-bold tracking-wide text-[#0F172A] uppercase mb-5">
                {group.title}
              </h3>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link 
                      href={link.href} 
                      className="text-sm text-[#64748B] hover:text-[#3B82F6] transition-colors inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-[#E5EDF4] bg-[#F8FAFB]">
        <div className="mx-auto max-w-7xl px-6 lg:px-8 py-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-[#64748B]">
              © 2026 AutoUGC. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <CookiePreferencesFooterButton />
              <Link 
                href="/sitemap.xml" 
                className="text-xs text-[#64748B] hover:text-[#3B82F6] transition-colors"
              >
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
