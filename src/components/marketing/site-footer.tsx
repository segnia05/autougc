import Link from "next/link";

const columns = [
  { title: "Product", links: [{ href: "/library", label: "Library" }, { href: "/studio", label: "Studio" }, { href: "/guides/text-on-a-reaction-clip", label: "SaaS offer on a clip" }, { href: "/pricing", label: "Plans" }, { href: "/#faq", label: "FAQ" }] },
  { title: "Company", links: [{ href: "/contact", label: "Contact" }] },
  { title: "Legal", links: [{ href: "/terms", label: "Terms" }, { href: "/privacy", label: "Privacy" }, { href: "/cookies", label: "Cookies" }] },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[#272B31] bg-[#0B0C0E]">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-14 md:grid-cols-4 md:px-7 lg:px-10 xl:px-14">
        <div>
          <p className="text-[15px] font-semibold text-[#F5F6F7]">Tikreels</p>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[#A4A9B1]">Marketing videos for SaaS, websites, and apps. You get the clips. You post them.</p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-[#747B85]">{column.title}</p>
            <ul className="mt-4 space-y-2">
              {column.links.map((link) => (
                <li key={link.label}><Link href={link.href} className="text-sm text-[#A4A9B1] hover:text-[#F5F6F7]">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#272B31]">
        <p className="mx-auto max-w-[1440px] px-5 py-5 text-xs text-[#747B85] md:px-7 lg:px-10 xl:px-14">© 2026 Tikreels</p>
      </div>
    </footer>
  );
}
