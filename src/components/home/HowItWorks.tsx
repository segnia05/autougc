/**
 * How It Works Component
 * 
 * 3-step process section
 */

import Link from "next/link";

const STEPS = [
  {
    number: "01",
    title: "Find your reaction",
    description: "Search 3,000+ clips by emotion, scenario or length. Preview the full video before you commit.",
  },
  {
    number: "02",
    title: "Make it yours",
    description: "Open the Studio, drop in your headline, pick the typeface, set when it lands. Drag it anywhere.",
  },
  {
    number: "03",
    title: "Export and post",
    description: "Download a 1080×1920 MP4 with your text burned in — one weekly allowance per export.",
  },
];

export function HowItWorks() {
  return (
    <section className="px-4 md:px-6 lg:px-8 py-section-md bg-paper">
      <div className="max-w-container mx-auto">
        {/* Section Header */}
        <div className="mb-16 max-w-3xl">
          <div className="text-terracotta uppercase tracking-wider text-caption font-semibold mb-4">
            From blank page to posted in ten minutes.
          </div>
          <div className="flex items-start justify-between gap-8">
            <h2 className="font-serif text-h2 leading-[0.94] tracking-[-0.025em] text-ink">
              From blank page to<br />posted in ten minutes.
            </h2>
            <p className="text-body-sm text-terracotta max-w-xs pt-2">
              No filming, no lighting, no editing software.<br />
              <span className="font-medium">Three steps, every time.</span>
            </p>
          </div>
        </div>

        {/* Steps Grid */}
        <div className="grid md:grid-cols-3 gap-8 md:gap-12">
          {STEPS.map((step) => (
            <div key={step.number} className="space-y-4">
              <div className="text-caption text-muted font-medium">{step.number}</div>
              <h3 className="font-serif text-[28px] leading-[0.94] tracking-[-0.025em] text-ink">
                {step.title}
              </h3>
              <p className="text-body text-body leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
