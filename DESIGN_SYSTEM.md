# AutoUGC Design System - NEXAUDIO Inspired

## 🎨 Complete Design System Documentation

---

## Color Palette

### Primary Colors
```css
/* Brand Identity */
--brand-primary: #1E293B      /* Slate 800 - Main brand color */
--brand-primary-hover: #0F172A /* Slate 900 - Hover state */
--brand-accent: #3B82F6        /* Blue 500 - Action color */
--brand-accent-hover: #2563EB  /* Blue 600 - Accent hover */

/* Background Colors */
--bg-canvas: #F8FAFB          /* Main background */
--bg-canvas-subtle: #EEF4F8   /* Subtle background variation */
--bg-surface: #FFFFFF         /* Card surfaces */
--bg-surface-elevated: #FFFFFF /* Elevated cards */
--bg-surface-hover: #F5F9FC   /* Hover background */

/* Text Colors */
--text-primary: #0F172A       /* Slate 900 - Primary text */
--text-secondary: #475569     /* Slate 600 - Secondary text */
--text-muted: #64748B         /* Slate 500 - Muted text */
--text-light: #94A3B8         /* Slate 400 - Light text */

/* Border Colors */
--border-subtle: #E5EDF4      /* Light borders */
--border-default: #D1DFE9     /* Default borders */
--border-active: #A8C3D6      /* Active/hover borders */

/* Gradient Colors */
--bg-gradient-start: #FFFFFF
--bg-gradient-end: #E8F2F8

/* Semantic Colors */
--success: #10B981            /* Green 500 */
--warning: #F59E0B            /* Amber 500 */
--danger: #EF4444             /* Red 500 */
--info: #3B82F6               /* Blue 500 */
```

### Color Usage Guidelines

#### Text Hierarchy
```
Headings (h1-h6):     --text-primary (#0F172A)
Body Text:            --text-secondary (#475569)
Captions/Labels:      --text-muted (#64748B)
Disabled/Placeholder: --text-light (#94A3B8)
```

#### Background Hierarchy
```
Page Background:      --bg-canvas (#F8FAFB)
Cards/Modals:         --bg-surface (#FFFFFF)
Elevated Cards:       --bg-surface-elevated (#FFFFFF)
Hover States:         --bg-surface-hover (#F5F9FC)
```

#### Border Usage
```
Dividers:            --border-subtle (#E5EDF4)
Card Borders:        --border-default (#D1DFE9)
Active Elements:     --border-active (#A8C3D6)
Focus Rings:         --brand-primary (#1E293B)
```

---

## Typography

### Font Stack
```css
font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif;
```

### Type Scale

#### Display
```css
/* Hero Headlines */
.text-7xl {
  font-size: 4.5rem;    /* 72px */
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.text-6xl {
  font-size: 3.75rem;   /* 60px */
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.text-5xl {
  font-size: 3rem;      /* 48px */
  line-height: 1.1;
  font-weight: 700;
  letter-spacing: -0.025em;
}
```

#### Headings
```css
.text-4xl {
  font-size: 2.25rem;   /* 36px */
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.text-3xl {
  font-size: 1.875rem;  /* 30px */
  line-height: 1.25;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.text-2xl {
  font-size: 1.5rem;    /* 24px */
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.015em;
}

.text-xl {
  font-size: 1.25rem;   /* 20px */
  line-height: 1.4;
  font-weight: 600;
  letter-spacing: -0.01em;
}
```

#### Body
```css
.text-lg {
  font-size: 1.125rem;  /* 18px */
  line-height: 1.6;
  font-weight: 400;
}

.text-base {
  font-size: 1rem;      /* 16px */
  line-height: 1.6;
  font-weight: 400;
}

.text-sm {
  font-size: 0.875rem;  /* 14px */
  line-height: 1.5;
  font-weight: 400;
}

.text-xs {
  font-size: 0.75rem;   /* 12px */
  line-height: 1.5;
  font-weight: 400;
}
```

### Font Weights
```css
.font-normal { font-weight: 400; }   /* Body text */
.font-medium { font-weight: 500; }   /* Emphasis */
.font-semibold { font-weight: 600; } /* Buttons, labels */
.font-bold { font-weight: 700; }     /* Headings */
```

### Letter Spacing
```css
.tracking-tighter { letter-spacing: -0.025em; } /* Display */
.tracking-tight { letter-spacing: -0.015em; }   /* Headings */
.tracking-normal { letter-spacing: -0.011em; }  /* Body */
.tracking-wide { letter-spacing: 0.025em; }     /* Labels */
.tracking-wider { letter-spacing: 0.05em; }     /* Badges */
.tracking-widest { letter-spacing: 0.1em; }     /* Tags */
```

---

## Spacing System

### Base Unit: 4px (0.25rem)

```css
/* Spacing Scale */
--space-0: 0;
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;   /* 12px */
--space-4: 1rem;      /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;     /* 48px */
--space-16: 4rem;     /* 64px */
--space-20: 5rem;     /* 80px */
--space-24: 6rem;     /* 96px */
--space-32: 8rem;     /* 128px */
```

### Component Spacing

#### Padding
```css
/* Buttons */
.btn-sm: 0.5rem 1rem      /* 8px 16px */
.btn-md: 0.75rem 1.5rem   /* 12px 24px */
.btn-lg: 0.875rem 1.75rem /* 14px 28px */

/* Cards */
.card-sm: 1rem            /* 16px */
.card-md: 1.5rem          /* 24px */
.card-lg: 2rem            /* 32px */

/* Sections */
.section-sm: 3rem         /* 48px */
.section-md: 5rem         /* 80px */
.section-lg: 6rem         /* 96px */
```

#### Gaps
```css
/* Grid Gaps */
.gap-xs: 0.5rem   /* 8px */
.gap-sm: 0.75rem  /* 12px */
.gap-md: 1rem     /* 16px */
.gap-lg: 1.5rem   /* 24px */
.gap-xl: 2rem     /* 32px */
```

---

## Border Radius

```css
/* Border Radius Scale */
--radius-sm: 8px;
--radius-md: 12px;
--radius-lg: 16px;
--radius-xl: 20px;
--radius-2xl: 24px;
--radius-3xl: 32px;
--radius-full: 9999px;

/* Component Usage */
Buttons: 12px
Cards: 20px - 24px
Badges: 8px
Avatars: 10px - 12px
Modals: 24px - 32px
Images: 16px - 20px
```

---

## Shadows

### Shadow Scale
```css
/* Elevation System */
--shadow-xs: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

--shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);

--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
             0 2px 4px -1px rgba(0, 0, 0, 0.06);

--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
             0 4px 6px -2px rgba(0, 0, 0, 0.05);

--shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
             0 10px 10px -5px rgba(0, 0, 0, 0.04);

--shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);

--shadow-product: 0 30px 60px -12px rgba(0, 0, 0, 0.15);
```

### Shadow Usage
```
Buttons: shadow-sm
Cards: shadow-md
Elevated Cards: shadow-lg
Modals: shadow-xl
Product Images: shadow-product
Dropdowns: shadow-lg
```

---

## Components

### Buttons

#### Primary Button
```tsx
<button className="btn-primary">
  Button Text
  <Icon />
</button>
```

```css
.btn-primary {
  background-color: var(--action-primary);
  color: white;
  font-weight: 600;
  font-size: 0.9375rem;
  padding: 0.875rem 1.75rem;
  border-radius: 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-primary:hover {
  background-color: var(--action-primary-hover);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
```

#### Secondary Button
```tsx
<button className="btn-secondary">
  Button Text
  <Icon />
</button>
```

```css
.btn-secondary {
  background-color: white;
  color: var(--text-primary);
  font-weight: 600;
  font-size: 0.9375rem;
  padding: 0.875rem 1.75rem;
  border-radius: 12px;
  border: 1.5px solid var(--border-default);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.btn-secondary:hover {
  background-color: var(--bg-surface-hover);
  border-color: var(--border-active);
  transform: translateY(-1px);
}
```

### Cards

#### Standard Card
```tsx
<div className="card-premium">
  {/* Content */}
</div>
```

```css
.card-premium {
  background: white;
  border: 1px solid var(--border-subtle);
  border-radius: 24px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.card-premium:hover {
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.08);
  transform: translateY(-2px);
}
```

#### Elevated Card
```tsx
<div className="card-elevated">
  {/* Content */}
</div>
```

```css
.card-elevated {
  background: white;
  border: 1px solid var(--border-default);
  border-radius: 32px;
  box-shadow: var(--shadow-product);
  backdrop-filter: blur(20px);
}
```

### Feature Card
```tsx
<article className="feature-card">
  <div className="feature-icon-wrapper">
    <Icon className="h-6 w-6 text-white" />
  </div>
  <h3 className="mt-6 text-sm font-bold tracking-wide uppercase">
    Feature Title
  </h3>
  <p className="mt-3 text-sm leading-relaxed text-secondary">
    Feature description
  </p>
</article>
```

```css
.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 20px;
  border: 1px solid var(--border-subtle);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.feature-card:hover {
  border-color: var(--brand-accent);
  box-shadow: 0 8px 16px -4px rgba(59, 130, 246, 0.15);
  transform: translateY(-4px);
}

.feature-icon-wrapper {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);
}
```

### Specification Badge
```tsx
<div className="spec-badge">
  <div className="spec-icon">
    <Icon className="h-6 w-6 text-blue" />
  </div>
  <dt className="text-[10px] font-bold tracking-[0.2em]">
    LABEL
  </dt>
  <dd className="text-sm font-bold">
    Value
  </dd>
</div>
```

```css
.spec-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  padding: 1.5rem;
  background: white;
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
}

.spec-badge:hover {
  border-color: var(--border-active);
  box-shadow: var(--shadow-md);
}

.spec-icon {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  background: linear-gradient(135deg, #EFF6FF 0%, #FFFFFF 100%);
}
```

### Trust Badge
```tsx
<div className="trust-badge">
  <div className="trust-icon">
    <Icon className="h-5 w-5 text-blue" />
  </div>
  <div>
    <p className="text-xs font-bold tracking-wider">TITLE</p>
    <p className="text-xs text-muted">Description</p>
  </div>
</div>
```

```css
.trust-badge {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem;
  background: white;
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  transition: border-color 0.2s;
}

.trust-badge:hover {
  border-color: var(--brand-accent);
}

.trust-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--brand-subtle);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
```

---

## Gradients

### Background Gradients
```css
/* Radial Hero Gradient */
.gradient-radial-hero {
  background: 
    radial-gradient(circle at 50% 20%, rgba(59, 130, 246, 0.08) 0%, transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(147, 197, 253, 0.08) 0%, transparent 50%);
}

/* Mesh Gradient */
.gradient-mesh {
  background-image: 
    radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.1) 0px, transparent 50%),
    radial-gradient(at 100% 0%, rgba(147, 197, 253, 0.08) 0px, transparent 50%),
    radial-gradient(at 100% 100%, rgba(59, 130, 246, 0.05) 0px, transparent 50%),
    radial-gradient(at 0% 100%, rgba(147, 197, 253, 0.08) 0px, transparent 50%);
}

/* Page Gradient */
.bg-gradient-to-b {
  background: linear-gradient(to bottom, #F8FAFB 0%, #FFFFFF 100%);
}
```

### Element Gradients
```css
/* Icon Container */
background: linear-gradient(135deg, #3B82F6 0%, #60A5FA 100%);

/* Logo Background */
background: linear-gradient(to bottom right, #1E293B 0%, #334155 100%);

/* Text Gradient */
background: linear-gradient(to right, #1E293B 0%, #3B82F6 50%, #1E293B 100%);
background-clip: text;
-webkit-text-fill-color: transparent;
```

---

## Animations

### Animation Timing
```css
/* Easing Functions */
--ease-out: cubic-bezier(0.4, 0, 0.2, 1);
--ease-in: cubic-bezier(0.4, 0, 1, 1);
--ease-in-out: cubic-bezier(0.4, 0, 0.6, 1);

/* Durations */
--duration-fast: 0.15s;
--duration-normal: 0.2s;
--duration-slow: 0.3s;
--duration-slower: 0.6s;
```

### Keyframe Animations
```css
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes pulse-subtle {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}
```

### Animation Classes
```css
.fade-in-up {
  animation: fade-in-up 0.6s ease both;
}

.fade-in-up-delay-1 {
  animation: fade-in-up 0.6s ease 0.1s both;
}

.fade-in-up-delay-2 {
  animation: fade-in-up 0.6s ease 0.2s both;
}

.fade-in-up-delay-3 {
  animation: fade-in-up 0.6s ease 0.3s both;
}
```

---

## Icons

### Icon Sizes
```css
/* Size Scale */
.icon-xs { width: 12px; height: 12px; }   /* 0.75rem */
.icon-sm { width: 16px; height: 16px; }   /* 1rem */
.icon-md { width: 20px; height: 20px; }   /* 1.25rem */
.icon-lg { width: 24px; height: 24px; }   /* 1.5rem */
.icon-xl { width: 32px; height: 32px; }   /* 2rem */
```

### Icon Usage
```
Navigation: 20px (icon-md)
Buttons: 16px (icon-sm)
Feature Cards: 24px (icon-lg)
Hero Elements: 32px (icon-xl)
Specifications: 24px (icon-lg)
```

---

## Responsive Breakpoints

```css
/* Mobile First Approach */
@media (min-width: 640px) { /* sm */ }
@media (min-width: 768px) { /* md */ }
@media (min-width: 1024px) { /* lg */ }
@media (min-width: 1280px) { /* xl */ }
@media (min-width: 1536px) { /* 2xl */ }
```

### Container Sizes
```css
.container {
  max-width: 100%;
  margin: 0 auto;
  padding: 0 1.5rem;
}

@media (min-width: 640px) {
  .container { max-width: 640px; }
}

@media (min-width: 768px) {
  .container { max-width: 768px; }
}

@media (min-width: 1024px) {
  .container { max-width: 1024px; padding: 0 2rem; }
}

@media (min-width: 1280px) {
  .container { max-width: 1280px; }
}

@media (min-width: 1536px) {
  .container { max-width: 1536px; }
}
```

---

## Accessibility

### Focus States
```css
:focus-visible {
  outline: 2px solid var(--brand-primary);
  outline-offset: 2px;
  border-radius: inherit;
}

button:focus-visible,
a:focus-visible {
  outline: 2px solid var(--brand-accent);
  outline-offset: 2px;
}
```

### Skip Links
```css
.skip-link {
  position: absolute;
  top: -40px;
  left: 0;
  background: var(--brand-primary);
  color: white;
  padding: 8px;
  text-decoration: none;
  z-index: 100;
}

.skip-link:focus {
  top: 0;
}
```

### Reduced Motion
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## Usage Examples

### Hero Section
```tsx
<section className="relative overflow-hidden pt-20 pb-24 lg:pt-32 lg:pb-32">
  <div className="absolute inset-0 gradient-radial-hero" />
  <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
    <div className="fade-in-up">
      <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight">
        Your Headline
      </h1>
      <p className="mt-6 text-lg text-secondary">
        Your description
      </p>
      <div className="mt-8 flex gap-4">
        <button className="btn-primary">Primary CTA</button>
        <button className="btn-secondary">Secondary CTA</button>
      </div>
    </div>
  </div>
</section>
```

### Feature Grid
```tsx
<section className="py-24">
  <div className="mx-auto max-w-7xl px-6 lg:px-8">
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {features.map(feature => (
        <article key={feature.id} className="feature-card">
          <div className="feature-icon-wrapper">
            <feature.icon className="h-6 w-6 text-white" />
          </div>
          <h3 className="mt-6 text-sm font-bold uppercase">
            {feature.title}
          </h3>
          <p className="mt-3 text-sm text-secondary">
            {feature.description}
          </p>
        </article>
      ))}
    </div>
  </div>
</section>
```

---

## Best Practices

### Do's ✅
- Use consistent spacing from the spacing scale
- Apply proper shadow elevation
- Use semantic color variables
- Implement proper focus states
- Follow animation guidelines
- Test on multiple screen sizes
- Ensure proper contrast ratios
- Use appropriate icon sizes

### Don'ts ❌
- Don't use arbitrary spacing values
- Don't skip hover/focus states
- Don't mix different border radius values randomly
- Don't ignore reduced motion preferences
- Don't use low-contrast color combinations
- Don't forget mobile responsiveness
- Don't overuse animations
- Don't ignore accessibility guidelines

---

**Version:** 1.0
**Last Updated:** 2026
**Maintained By:** AutoUGC Design Team
