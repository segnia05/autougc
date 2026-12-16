/**
 * Feature Cards Component
 * 
 * 4 feature cards with icons
 */

const FEATURES = [
  {
    id: "library",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
    title: "A library that never runs dry",
    description: "Thousands of professionally produced vertical reactions — surprise, delight, confusion, celebration — searchable by emotion, setting and length.",
  },
  {
    id: "studio",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
      </svg>
    ),
    title: "A Studio built for words",
    description: "Unlimited text layers with real typography controls: font, weight, colour, boxes, shadows, rotation and timing. No timeline guesswork.",
  },
  {
    id: "export",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
    ),
    title: "Export in seconds",
    description: "1080×1920 MP4 with your overlays burned in. Download or publish, then get straight back to the next idea.",
  },
  {
    id: "rights",
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Clear rights, clear access",
    description: "Every clip shows whether it's included in your plan, needs a release pack, or is locked. No surprise charges, ever.",
  },
];

export function FeatureCards() {
  return (
    <section className="px-4 md:px-6 lg:px-8 py-section-md bg-raised">
      <div className="max-w-container mx-auto">
        {/* Section Header */}
        <div className="mb-16 text-center">
          <div className="text-terracotta uppercase tracking-wider text-caption font-semibold mb-4">
            WHY CREATORS STAY
          </div>
          <h2 className="font-serif text-h2 leading-[0.94] tracking-[-0.025em] text-ink max-w-2xl mx-auto">
            Everything you need to post daily, nothing you don't.
          </h2>
        </div>

        {/* Feature Grid */}
        <div className="grid md:grid-cols-2 gap-6 md:gap-8">
          {FEATURES.map((feature) => (
            <div
              key={feature.id}
              className="bg-paper rounded-card p-8 border border-hairline shadow-soft hover:shadow-lift transition-all duration-enter ease-smooth hover:-translate-y-1"
            >
              <div className="w-12 h-12 rounded-card bg-raised border border-hairline flex items-center justify-center text-terracotta mb-6">
                {feature.icon}
              </div>
              <h3 className="font-serif text-[24px] leading-[0.94] tracking-[-0.025em] text-ink mb-3">
                {feature.title}
              </h3>
              <p className="text-body text-body leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
