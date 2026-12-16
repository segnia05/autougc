/**
 * Public Footer Component
 * 
 * Editorial footer with 4 columns
 */

import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="bg-raised border-t border-hairline">
      <div className="max-w-container mx-auto px-4 md:px-6 lg:px-8 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-ink flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <span className="text-[20px] font-normal text-ink">tikreels.</span>
            </div>
            <p className="text-body-sm text-body leading-relaxed">
              Find your reaction. Make it yours.<br />
              Thousands of professional reaction clips, one calm Studio, zero filming.
            </p>
          </div>

          {/* Product Links */}
          <div>
            <h4 className="text-caption uppercase tracking-wider font-semibold text-muted mb-4">
              PRODUCT
            </h4>
            <ul className="space-y-3">
              <li>
                <Link href="/library" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Library
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Pricing
                </Link>
              </li>
              <li>
                <Link href="/studio" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Studio
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-caption uppercase tracking-wider font-semibold text-muted mb-4">
              COMPANY
            </h4>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  About
                </Link>
              </li>
              <li>
                <Link href="#how-it-works" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  How it works
                </Link>
              </li>
              <li>
                <Link href="/support" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h4 className="text-caption uppercase tracking-wider font-semibold text-muted mb-4">
              LEGAL
            </h4>
            <ul className="space-y-3">
              <li>
                <Link href="/terms" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/licensing" className="text-body-sm text-body hover:text-ink transition-colors duration-state">
                  Licensing
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-hairline flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <p className="text-body-sm text-muted">
            © {new Date().getFullYear()} Tikreels. All reaction footage licensed for platform use.
          </p>
          <p className="text-body-sm text-body">
            Made for creators who post every day.
          </p>
        </div>
      </div>
    </footer>
  );
}
