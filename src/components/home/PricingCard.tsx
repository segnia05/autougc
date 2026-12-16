/**
 * Pricing Card Component
 * 
 * Enhanced pricing card for homepage with badges
 */

import { Button } from "@/components/ui/Button";
import Link from "next/link";

interface PricingFeature {
  text: string;
  included: boolean;
}

interface PricingCardProps {
  title: string;
  price: string;
  period: string;
  badge?: string;
  badgeVariant?: 'popular' | 'onetime';
  features: PricingFeature[];
  ctaText: string;
  ctaHref: string;
  highlighted?: boolean;
}

export function PricingCard({
  title,
  price,
  period,
  badge,
  badgeVariant = 'popular',
  features,
  ctaText,
  ctaHref,
  highlighted = false,
}: PricingCardProps) {
  return (
    <div
      className={`relative rounded-card-lg border-2 p-6 transition-all duration-300 hover:shadow-card-hover ${
        highlighted
          ? 'bg-surface-subtle border-brand-primary'
          : 'bg-surface-default border-border-default'
      }`}
    >
      {/* Badge */}
      {badge && (
        <div className="absolute -top-3 left-6">
          <span
            className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
              badgeVariant === 'popular'
                ? 'bg-brand-primary text-white'
                : 'bg-surface-default text-brand-primary border-2 border-brand-primary'
            }`}
          >
            {badge}
          </span>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h3 className="heading-3 text-text-primary mb-2">{title}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-h1 font-semibold text-brand-primary">{price}</span>
          <span className="text-body text-text-secondary">{period}</span>
        </div>
      </div>

      {/* Features */}
      <ul className="space-y-3 mb-6">
        {features.map((feature, index) => (
          <li key={index} className="flex items-start gap-3">
            <svg
              className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                feature.included ? 'text-success' : 'text-text-tertiary'
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {feature.included ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              )}
            </svg>
            <span className={`text-body ${feature.included ? 'text-text-primary' : 'text-text-tertiary line-through'}`}>
              {feature.text}
            </span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Button variant="primary" size="lg" fullWidth asChild>
        <Link href={ctaHref}>{ctaText}</Link>
      </Button>
    </div>
  );
}
