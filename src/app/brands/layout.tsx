import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "Tikreels for SaaS marketing, not this page",
  description: "This old page is not the product. Tikreels is reaction videos for marketing a SaaS, website, or app.",
  path: "/brands",
  index: false,
});

export default function BrandsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
