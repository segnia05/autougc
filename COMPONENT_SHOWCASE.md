# Component Showcase - Quick Visual Reference

## 🎨 Visual Component Library

This document provides copy-paste ready examples of all new components.

---

## 🔘 Buttons

### Primary Button (Dark)
```tsx
<button className="btn-primary group">
  Get Started
  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
</button>
```
**Visual:** Dark blue-slate button with white text, shadow, and lift on hover

---

### Secondary Button (Light)
```tsx
<button className="btn-secondary group">
  Learn More
  <ArrowRight className="h-4 w-4" />
</button>
```
**Visual:** White button with border, lifts on hover

---

### Icon Button
```tsx
<button 
  aria-label="Search" 
  className="flex h-10 w-10 items-center justify-center rounded-xl hover:bg-[#F8FAFB] transition-colors"
>
  <Search className="h-5 w-5 text-[#0F172A]" />
</button>
```
**Visual:** Square button with rounded corners, icon only

---

## 📦 Cards

### Premium Card (Standard)
```tsx
<div className="card-premium p-6">
  <h3 className="text-lg font-bold text-[#0F172A]">Card Title</h3>
  <p className="mt-2 text-sm text-[#475569]">
    Card description goes here
  </p>
  <button className="mt-4 btn-primary">Action</button>
</div>
```
**Visual:** White card with subtle shadow, hover lift effect

---

### Elevated Card (Hero)
```tsx
<div className="card-elevated p-8 lg:p-12">
  <div className="aspect-[9/16] rounded-2xl bg-gradient-to-br from-[#1E293B] to-[#334155]">
    {/* Product showcase */}
  </div>
  <p className="mt-4 text-center text-xs font-bold tracking-widest text-[#94A3B8]">
    BRAND NAME
  </p>
</div>
```
**Visual:** Premium card with large shadow, perfect for hero sections

---

### Feature Card
```tsx
<article className="feature-card">
  <div className="feature-icon-wrapper">
    <Zap className="h-6 w-6 text-white" />
  </div>
  <h3 className="mt-6 text-sm font-bold tracking-wide uppercase text-[#0F172A]">
    Fast Performance
  </h3>
  <p className="mt-3 text-sm leading-relaxed text-[#475569]">
    Lightning-fast processing for instant results
  </p>
</article>
```
**Visual:** White card with gradient icon, blue border on hover, translates up

---

## 🏷️ Badges & Tags

### Category Badge
```tsx
<div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-xs font-semibold tracking-wider text-[#3B82F6]">
  <Sparkles className="h-3.5 w-3.5" />
  FEATURED
</div>
```
**Visual:** Light blue pill badge with icon

---

### Spec Badge
```tsx
<div className="spec-badge group">
  <div className="spec-icon">
    <Video className="h-6 w-6 text-[#3B82F6]" />
  </div>
  <dt className="text-[10px] font-bold tracking-[0.2em] text-[#94A3B8]">
    FORMAT
  </dt>
  <dd className="text-sm font-bold text-[#0F172A]">
    9:16 VERTICAL
  </dd>
</div>
```
**Visual:** Vertical badge with icon, label, and value

---

### Trust Badge
```tsx
<div className="trust-badge">
  <div className="trust-icon">
    <Shield className="h-5 w-5 text-[#3B82F6]" />
  </div>
  <div>
    <p className="text-xs font-bold tracking-wider text-[#0F172A]">
      2-YEAR WARRANTY
    </p>
    <p className="mt-1 text-xs text-[#64748B]">
      Full product coverage
    </p>
  </div>
</div>
```
**Visual:** Horizontal badge with icon and two-line text

---

### Floating Info Badge
```tsx
<div className="absolute -right-4 -bottom-4 bg-white rounded-2xl shadow-xl p-4 border border-[#E5EDF4]">
  <div className="flex items-center gap-3">
    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center">
      <Zap className="h-5 w-5 text-white" />
    </div>
    <div>
      <p className="text-xs font-semibold text-[#0F172A]">35MS</p>
      <p className="text-[10px] text-[#64748B]">Response Time</p>
    </div>
  </div>
</div>
```
**Visual:** White card with gradient icon circle, positioned absolutely

---

## 📐 Layouts

### Section Container
```tsx
<section className="py-24 bg-white">
  <div className="mx-auto max-w-7xl px-6 lg:px-8">
    {/* Content */}
  </div>
</section>
```
**Purpose:** Standard section wrapper with consistent padding

---

### Two-Column Layout
```tsx
<div className="grid items-center gap-16 lg:grid-cols-2 lg:gap-20">
  <div className="fade-in-up">
    {/* Left content */}
  </div>
  <div className="fade-in-up-delay-2">
    {/* Right content */}
  </div>
</div>
```
**Visual:** Stacks on mobile, side-by-side on desktop

---

### Feature Grid (4 columns)
```tsx
<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
  {items.map(item => (
    <div key={item.id} className="feature-card">
      {/* Feature content */}
    </div>
  ))}
</div>
```
**Visual:** 1 column mobile, 2 tablet, 4 desktop

---

## 🎨 Gradients

### Radial Hero Background
```tsx
<div className="relative">
  <div className="absolute inset-0 gradient-radial-hero pointer-events-none" />
  <div className="relative">
    {/* Content */}
  </div>
</div>
```
**Visual:** Subtle blue radial gradient overlay

---

### Logo Gradient
```tsx
<div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#1E293B] to-[#334155] text-white font-bold">
  A
</div>
```
**Visual:** Dark gradient square with rounded corners

---

### Icon Container Gradient
```tsx
<div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center shadow-lg">
  <Icon className="h-6 w-6 text-white" />
</div>
```
**Visual:** Blue gradient square with shadow

---

### Text Gradient
```tsx
<h1 className="text-5xl font-bold">
  Amazing
  <br />
  <span className="bg-gradient-to-r from-[#1E293B] via-[#3B82F6] to-[#1E293B] bg-clip-text text-transparent">
    Headline
  </span>
</h1>
```
**Visual:** Text with blue gradient effect

---

## 🎭 Typography

### Display Heading
```tsx
<h1 className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl text-[#0F172A]">
  Your Amazing Headline
</h1>
```
**Visual:** Very large, bold, tight spacing

---

### Section Heading
```tsx
<h2 className="text-4xl font-bold tracking-tight sm:text-5xl text-[#0F172A]">
  Section Title
</h2>
```
**Visual:** Large, bold heading

---

### Body Text
```tsx
<p className="text-lg leading-relaxed text-[#475569] max-w-xl">
  Your body text with good readability and line height
</p>
```
**Visual:** Medium size, relaxed spacing, secondary color

---

### Small Text
```tsx
<p className="text-sm text-[#64748B]">
  Small descriptive text
</p>
```
**Visual:** Small, muted color

---

### Label Text
```tsx
<p className="text-xs font-bold tracking-wider uppercase text-[#94A3B8]">
  Label
</p>
```
**Visual:** Tiny, all caps, wide tracking

---

## ✨ Animations

### Fade In Up
```tsx
<div className="fade-in-up">
  {/* Content fades in and slides up */}
</div>
```
**Effect:** Opacity 0→1, translateY 24px→0

---

### Staggered Animation
```tsx
<div className="fade-in-up">First</div>
<div className="fade-in-up-delay-1">Second (0.1s delay)</div>
<div className="fade-in-up-delay-2">Third (0.2s delay)</div>
<div className="fade-in-up-delay-3">Fourth (0.3s delay)</div>
```
**Effect:** Sequential entrance animations

---

### Hover Lift
```tsx
<div className="transition-all hover:translate-y-[-2px] hover:shadow-lg">
  {/* Content lifts on hover */}
</div>
```
**Effect:** Moves up 2px with shadow increase

---

## 🎯 Complete Section Examples

### Hero Section
```tsx
<section className="relative overflow-hidden pt-20 pb-24 lg:pt-32 lg:pb-32">
  {/* Background */}
  <div className="absolute inset-0 gradient-radial-hero pointer-events-none" />
  
  <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
    <div className="grid items-center gap-16 lg:grid-cols-2">
      {/* Left: Text */}
      <div className="fade-in-up">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-xs font-semibold tracking-wider text-[#3B82F6] mb-6">
          <Sparkles className="h-3.5 w-3.5" />
          NEW FEATURE
        </div>
        
        <h1 className="text-5xl font-bold leading-[1.1] tracking-tight sm:text-6xl lg:text-7xl">
          Create Amazing
          <br />
          <span className="bg-gradient-to-r from-[#1E293B] via-[#3B82F6] to-[#1E293B] bg-clip-text text-transparent">
            Videos Fast
          </span>
        </h1>
        
        <p className="mt-6 text-lg leading-relaxed text-[#475569] max-w-xl">
          Professional video creation platform with ultra-fast rendering
        </p>
        
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button className="btn-primary group">
            Get Started
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
          <button className="btn-secondary">
            Watch Demo
          </button>
        </div>
      </div>

      {/* Right: Visual */}
      <div className="relative fade-in-up-delay-2">
        <div className="card-elevated p-8 lg:p-12">
          <div className="aspect-[9/16] rounded-2xl bg-gradient-to-br from-[#1E293B] to-[#334155]">
            {/* Product visual */}
          </div>
        </div>
        
        {/* Floating badge */}
        <div className="absolute -right-4 -bottom-4 bg-white rounded-2xl shadow-xl p-4 border border-[#E5EDF4]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#60A5FA] flex items-center justify-center">
              <Zap className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-xs font-semibold">35MS</p>
              <p className="text-[10px] text-[#64748B]">Fast</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
```

---

### Specification Bar
```tsx
<section className="border-y border-[#E5EDF4] bg-white py-12">
  <div className="mx-auto max-w-7xl px-6 lg:px-8">
    <dl className="grid grid-cols-2 gap-6 md:grid-cols-4 lg:gap-8">
      {[
        { icon: Video, label: "FORMAT", value: "9:16" },
        { icon: Zap, label: "SPEED", value: "35MS" },
        { icon: Battery, label: "QUOTA", value: "100/WK" },
        { icon: Monitor, label: "PLATFORM", value: "MULTI" },
      ].map((spec) => (
        <div key={spec.label} className="spec-badge group">
          <div className="spec-icon">
            <spec.icon className="h-6 w-6 text-[#3B82F6]" />
          </div>
          <dt className="text-[10px] font-bold tracking-[0.2em] text-[#94A3B8]">
            {spec.label}
          </dt>
          <dd className="text-sm font-bold text-[#0F172A]">
            {spec.value}
          </dd>
        </div>
      ))}
    </dl>
  </div>
</section>
```

---

### Feature Grid
```tsx
<section className="py-24 bg-white">
  <div className="mx-auto max-w-7xl px-6 lg:px-8">
    {/* Header */}
    <div className="text-center mb-16">
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EFF6FF] px-4 py-2 text-xs font-semibold tracking-wider text-[#3B82F6] mb-4">
        FEATURES
      </div>
      <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
        Everything You Need
      </h2>
      <p className="mt-4 text-lg text-[#475569] max-w-2xl mx-auto">
        All the tools in one platform
      </p>
    </div>

    {/* Grid */}
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {[
        { icon: Layers3, title: "Layers", desc: "Unlimited layers" },
        { icon: Wand2, title: "AI Tools", desc: "Smart editing" },
        { icon: Zap, title: "Fast", desc: "Quick render" },
        { icon: Share2, title: "Share", desc: "One-click post" },
      ].map((feature) => (
        <article key={feature.title} className="feature-card">
          <div className="feature-icon-wrapper">
            <feature.icon className="h-6 w-6 text-white" />
          </div>
          <h3 className="mt-6 text-sm font-bold tracking-wide uppercase">
            {feature.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            {feature.desc}
          </p>
        </article>
      ))}
    </div>
  </div>
</section>
```

---

### Trust Section
```tsx
<section className="py-16 bg-gradient-to-b from-white to-[#F8FAFB] border-t border-[#E5EDF4]">
  <div className="mx-auto max-w-7xl px-6 lg:px-8">
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {[
        { icon: Shield, title: "2-YEAR WARRANTY", desc: "Full coverage" },
        { icon: Download, title: "FREE SHIPPING", desc: "All orders" },
        { icon: Calendar, title: "30-DAY RETURNS", desc: "Hassle-free" },
        { icon: Award, title: "24/7 SUPPORT", desc: "Always here" },
      ].map((badge) => (
        <div key={badge.title} className="trust-badge">
          <div className="trust-icon">
            <badge.icon className="h-5 w-5 text-[#3B82F6]" />
          </div>
          <div>
            <p className="text-xs font-bold tracking-wider">
              {badge.title}
            </p>
            <p className="mt-1 text-xs text-[#64748B]">
              {badge.desc}
            </p>
          </div>
        </div>
      ))}
    </div>
  </div>
</section>
```

---

## 🎨 Color Reference (Copy & Paste)

### CSS Variables
```css
/* Use in styles */
background-color: var(--bg-canvas);
color: var(--text-primary);
border-color: var(--border-subtle);
```

### Tailwind Classes
```tsx
/* Use in JSX */
className="bg-[var(--bg-canvas)] text-[var(--text-primary)] border-[var(--border-subtle)]"
```

### Direct Hex Values
```tsx
/* Primary Colors */
#1E293B  /* Brand Primary */
#3B82F6  /* Brand Accent (Blue) */
#0F172A  /* Text Primary */
#475569  /* Text Secondary */
#64748B  /* Text Muted */
#F8FAFB  /* Background Canvas */
#FFFFFF  /* White */
#E5EDF4  /* Border Subtle */
```

---

## 📏 Spacing Reference

```tsx
/* Padding */
p-4  = 1rem = 16px
p-6  = 1.5rem = 24px
p-8  = 2rem = 32px
p-12 = 3rem = 48px

/* Gap */
gap-4  = 1rem = 16px
gap-6  = 1.5rem = 24px
gap-8  = 2rem = 32px
gap-16 = 4rem = 64px

/* Margin */
mt-4  = 1rem = 16px
mt-6  = 1.5rem = 24px
mt-8  = 2rem = 32px
mt-16 = 4rem = 64px
```

---

## 🎯 Icon Size Reference

```tsx
/* Icon Classes */
h-3.5 w-3.5  = 14px (badges)
h-4 w-4      = 16px (buttons)
h-5 w-5      = 20px (nav, trust badges)
h-6 w-6      = 24px (feature icons)
h-8 w-8      = 32px (large icons)
```

---

## ✅ Quick Checklist

When creating a new component:
- [ ] Use CSS variables for colors
- [ ] Apply proper shadow (card-premium, shadow-md, etc.)
- [ ] Add hover states
- [ ] Include focus-visible styles
- [ ] Test on mobile/tablet/desktop
- [ ] Add appropriate animation
- [ ] Check color contrast
- [ ] Verify ARIA labels for icons

---

**🎨 All components ready to copy & paste!**
**📚 Reference this document while building new features**
