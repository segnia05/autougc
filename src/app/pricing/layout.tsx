import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Lifetime is $149.99 once. Monthly is $50. Content packs are $30 for Lifetime customers.",
};

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
