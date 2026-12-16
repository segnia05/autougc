# Manual Testing Guide - Phase 1 Homepage

**Quick start:** Run `npm run dev` and visit http://localhost:3000

---

## What to Verify

### 1. Hero Section ✨
**Location:** Top of homepage

**Check:**
- [ ] Large serif headline "Find your reaction. Make it yours." is prominent
- [ ] Studio mockup on right shows:
  - Dark interface (almost black background)
  - Video preview in center with orange "This is amazing!" text
  - Sidebar on left with icons
  - Settings panel on right showing color swatches and controls
  - Timeline at bottom with 8 frame thumbnails
- [ ] Two buttons below headline: "Explore the library" (orange) and "See how it works" (outlined)
- [ ] Looks good on mobile (stacked vertically)

**Expected feel:** Premium, editorial, modern

---

### 2. Value Points
**Location:** White section below hero

**Check:**
- [ ] Three columns with icons
- [ ] Icons have light orange circular backgrounds
- [ ] Titles: "Discover reactions", "Customize in Studio", "Export & share"
- [ ] Icons: magnifying glass, pen/edit, download arrow

---

### 3. How It Works
**Location:** Cream section with 4 steps

**Check:**
- [ ] "HOW IT WORKS" in small orange caps above headline
- [ ] Large serif headline: "Four simple steps..."
- [ ] 4 cards in a row (desktop) with numbers 1-4 in orange circles
- [ ] Step 1 shows grid of 4 reaction thumbnails
- [ ] Step 2 shows single large reaction preview
- [ ] Step 3 shows dark Studio editor
- [ ] Step 4 shows finished video with green checkmark
- [ ] Arrows between steps on desktop
- [ ] Stacks vertically on mobile

---

### 4. Pricing
**Location:** White section with two cards

**Check:**
- [ ] "CHOOSE YOUR ACCESS" in small orange caps
- [ ] Two cards side-by-side
- [ ] Left card (Lifetime):
  - Cream/beige background (not white)
  - "One-time purchase" badge at top
  - $149.99 in large orange text
  - 4 features with green checkmarks
  - Orange button: "Get lifetime access"
- [ ] Right card (Monthly):
  - White background
  - "Most Popular" orange badge at top
  - $50/month in large orange text
  - 4 features with green checkmarks
  - Orange button: "Get monthly access"
- [ ] "Compare all plans" link below cards

**Critical:** Verify prices are EXACTLY $149.99 and $50

---

### 5. Final CTA
**Location:** Dark section at bottom

**Check:**
- [ ] Very dark background (charcoal, almost black)
- [ ] White text
- [ ] Headline: "Ready to find your reaction?"
- [ ] Orange "Explore the library" button
- [ ] On desktop: grid of 6 colorful emoji reactions on right side
- [ ] On mobile: reaction grid hidden

---

### 6. Header
**Location:** Top navigation

**Check:**
- [ ] Tikreels logo with 3 orange curved waves and "Tikreels" text
- [ ] Links: "Library" and "Pricing"
- [ ] "Sign in" button (subtle)
- [ ] Orange CTA button on right

---

### 7. Footer
**Location:** Bottom of page

**Check:**
- [ ] Logo with tagline below
- [ ] 3 columns of links
- [ ] Copyright year matches current year

---

## Responsive Breakpoints to Test

### Mobile (375px)
- [ ] Everything stacks vertically
- [ ] Hero: text on top, mockup below
- [ ] 4 steps: each in its own row
- [ ] Pricing cards: stacked
- [ ] Reaction grid: hidden

### Tablet (768px)
- [ ] Hero: side-by-side starts appearing
- [ ] 4 steps: 2x2 grid
- [ ] Pricing cards: side-by-side

### Desktop (1440px)
- [ ] Hero: full 2-column layout
- [ ] 4 steps: all in one row with arrows
- [ ] Pricing cards: side-by-side with good spacing
- [ ] Reaction grid: visible

---

## Color Verification

Match these exact colors:

| Element | Color | Hex |
|---------|-------|-----|
| Page background | Warm cream | #F6F2EC |
| Primary buttons | Terracotta | #B9573B |
| Main text | Charcoal | #26221F |
| Studio mockup bg | Dark charcoal | #171615 |
| Final CTA bg | Dark charcoal | #26221F |

---

## Common Issues to Check

❌ **If Studio mockup looks broken:**
- Check that dark background is visible
- Verify panels are showing
- Timeline should have 8 frame thumbnails

❌ **If pricing cards look wrong:**
- Lifetime card MUST have cream background
- Monthly card MUST have white background
- Badges should float above cards

❌ **If workflow steps don't have arrows:**
- Only visible on desktop (≥1024px)
- Hidden on tablet and mobile

❌ **If fonts look wrong:**
- Large headlines should be serif (DM Serif Display)
- Body text should be sans-serif (Inter)

---

## Success Criteria

✅ **Visual fidelity:** Matches design reference image structure  
✅ **Content accuracy:** All approved text unchanged  
✅ **Pricing accuracy:** $149.99 and $50 exact  
✅ **Responsive:** Works on mobile, tablet, desktop  
✅ **Interactions:** Hover states work, links navigate  
✅ **No errors:** Console is clean  

---

## If Everything Looks Good

**Take screenshots at:**
1. Desktop (1440px)
2. Mobile (375px)

**Share with owner for approval.**

---

## If Something Looks Wrong

**Report:**
1. What section has the issue
2. What you expected to see
3. What you actually see
4. Screenshot if possible
5. Browser and viewport size

**I'll fix it immediately.**
