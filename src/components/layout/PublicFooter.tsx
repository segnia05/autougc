import Link from "next/link";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/library", label: "Library" },
      { href: "/pricing", label: "Pricing" },
      { href: "/studio", label: "Studio" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/contact", label: "About" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/contact", label: "Support" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Licensing" },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="border-t border-hairline bg-raised">
      <div className="mx-auto grid max-w-container gap-12 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4 md:px-6 lg:px-8">
        <div>
          <p className="text-[22px] font-medium tracking-[-0.03em] text-ink">tikreels<span className="text-terracotta">.</span></p>
          <p className="mt-4 max-w-[240px] text-sm leading-6 text-body">
            Find your reaction. Make it yours. Thousands of professional reaction clips, one calm Studio, zero filming.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{column.title}</p>
            <ul className="mt-4 space-y-3">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-body transition-colors hover:text-ink">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-hairline">
        <div className="mx-auto flex max-w-container flex-col gap-3 px-4 py-6 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-6 lg:px-8">
          <p>© 2026 Tikreels. All reaction footage licensed for platform use.</p>
          <p>Made for creators who post every day.</p>
        </div>
      </div>
    </footer>
  );
}
