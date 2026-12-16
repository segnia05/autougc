# Phase UI-3: Authenticated App Shell — COMPLETE ✅

**Status:** Complete  
**Progress:** 60% of UI rebuild (3/6 phases)  
**Date:** January 2025

---

## Overview

Built the authenticated application shell that wraps all dashboard pages (Library, Studio, Projects, Settings). This provides consistent navigation, account management, and allowance tracking across the authenticated experience.

---

## What was built

### 1. DashboardLayout Component
**File:** `src/components/layout/DashboardLayout.tsx`

Main authenticated shell that provides:
- Sidebar navigation (desktop)
- Mobile sidebar with backdrop
- Top bar integration
- Mobile bottom navigation (4 items)
- Page content wrapper with proper spacing
- Current page highlighting

**Key features:**
- Responsive sidebar (drawer on mobile, persistent on desktop)
- Click-outside and ESC to close mobile sidebar
- Mobile bottom nav with icons + labels
- Consistent `lg:pl-64` offset for desktop sidebar

---

### 2. DashboardSidebar Component
**File:** `src/components/layout/DashboardSidebar.tsx`

Navigation sidebar with:
- Logo area (Tikreels branding)
- 4 main nav items (Dashboard, Library, Projects, Settings)
- Active state highlighting (brand primary background)
- Footer links (Pricing, Help)
- Desktop fixed sidebar (always visible)
- Mobile drawer sidebar (slides in from left)
- Close button on mobile only

**Navigation items:**
- Dashboard → `/dashboard` (home icon)
- Library → `/library` (grid icon)
- Projects → `/projects` (document icon)
- Settings → `/settings` (gear icon)

**Visual design:**
- Uses design system colors (brand-primary for active)
- Consistent hover states (surface-hover)
- Icon + label for each item
- Border separator for footer links

---

### 3. DashboardTopBar Component
**File:** `src/components/layout/DashboardTopBar.tsx`

Top navigation bar with:
- Hamburger menu button (mobile only)
- Allowance indicator (desktop/tablet)
- Account menu dropdown
- Sticky positioning (`sticky top-0`)
- Background + border separator

**Responsive behavior:**
- Mobile: hamburger + allowance + account
- Desktop: spacer + allowance + account

---

### 4. AllowanceIndicator Component
**File:** `src/components/dashboard/AllowanceIndicator.tsx`

Compact weekly allowance widget:
- Shows `remaining / limit` count
- Color-coded status (success → warning → error)
- Mini progress bar (desktop only)
- Lightning bolt icon
- Links to dashboard for full details
- Loads data from `/api/v1/dashboard`

**States:**
- Loading skeleton
- Normal (green, <80% used)
- Low (warning, 80-95% used)
- Critical (error, >95% used)

**Hidden on mobile** to save space (allowance info visible on dashboard page).

---

### 5. AccountMenu Component
**File:** `src/components/dashboard/AccountMenu.tsx`

Dropdown account menu with:
- User avatar (initials in circle)
- Display name + email
- Plan badge (Lifetime or Monthly)
- Quick links (Dashboard, Settings, Pricing, Help)
- Sign out button (destructive color)

**Interaction:**
- Click avatar to open/close
- Click outside to close
- ESC to close
- Loads plan data from `/api/v1/dashboard`
- Uses Clerk `signOut()` and redirects to `/`

**Visual design:**
- Elevated card with shadow
- Border separators between sections
- Hover states for all links
- Error-colored sign out

---

### 6. Updated Dashboard Page
**File:** `src/app/dashboard/page.tsx`

Replaced `AppShell` with new `DashboardLayout`:
- Same data loading logic
- Same cards and content
- Now uses design system consistently
- Wrapped in `<DashboardLayout currentPage="dashboard">`

---

### 7. Placeholder Pages
Created placeholder pages using new layout to demonstrate shell:

**`src/app/library/page.tsx`:**
- Uses `DashboardLayout currentPage="library"`
- Search input + filter button (non-functional)
- "Coming in Phase UI-4" message

**`src/app/projects/page.tsx`:**
- Uses `DashboardLayout currentPage="projects"`
- "Coming in Phase UI-6" message

**`src/app/settings/page.tsx`:**
- Uses `DashboardLayout currentPage="settings"`
- "Coming in Phase UI-6" message

---

## Design decisions

### 1. Sidebar navigation over top nav
- Easier to scan vertically
- Better mobile drawer UX
- More space for future nav items
- Industry standard for SaaS apps

### 2. Mobile bottom navigation (not hamburger-only)
- Primary destinations always visible (Dashboard, Library, Projects, Settings)
- One-tap navigation (no open menu first)
- Better for thumb-reach on mobile
- Consistent with spec guidance

### 3. Allowance in top bar (not sidebar)
- More prominent position
- Always visible when scrolling
- Pairs well with account menu
- Desktop/tablet only (mobile sees it on dashboard)

### 4. Plan badge in account menu
- Reinforces membership status
- Visible without opening dashboard
- Accurate colors (lifetime orange, monthly blue)

### 5. Separate components (not monolithic)
- DashboardSidebar (navigation)
- DashboardTopBar (account + allowance)
- AllowanceIndicator (widget)
- AccountMenu (dropdown)
- DashboardLayout (composition)

Easier to test, maintain, and modify independently.

---

## Component hierarchy

```
DashboardLayout
├── Mobile backdrop (when sidebar open)
├── DashboardSidebar
│   ├── Logo
│   ├── Nav items (4)
│   └── Footer links (2)
├── Main content area
│   ├── DashboardTopBar
│   │   ├── Hamburger (mobile)
│   │   ├── AllowanceIndicator
│   │   └── AccountMenu
│   └── <children> (page content)
└── Mobile bottom nav (4 items)
```

---

## Responsive behavior

### Desktop (≥1024px)
- Sidebar always visible (fixed left, 256px wide)
- Content area offset `lg:pl-64`
- Allowance indicator + mini progress bar
- Account menu shows full name

### Tablet (768-1023px)
- Sidebar slides in as drawer
- Hamburger menu visible
- Allowance indicator (no mini bar)
- Account menu shows name

### Mobile (<768px)
- Sidebar slides in as drawer
- Hamburger menu visible
- Allowance hidden (shows on dashboard)
- Account menu shows avatar only
- Bottom navigation (4 items)

---

## Color usage

### Public pages (warm editorial)
- Surface page: `#F6F2EC` (cream)
- Surface default: `#FFFFFF` (white cards)
- Brand primary: `#B9573B` (orange actions)

### Authenticated shell (clean, not dark Studio yet)
- Surface page: `#F6F2EC` (same warm background)
- Surface default: `#FFFFFF` (cards, sidebar, top bar)
- Border default: `#E4DBD1` (separators)
- Text primary: `#26221F`
- Text secondary: `#756B63`

**Note:** Studio workspace (dark theme) arrives in Phase UI-5. For now, authenticated pages use the warm public palette to maintain consistency and prepare for Studio's dark workspace contrast.

---

## Accessibility

- Proper ARIA labels (`aria-label="Open menu"`, `aria-expanded`)
- Focus visible states (ring on keyboard focus)
- Semantic HTML (`<nav>`, `<header>`, `<main>`)
- Mobile backdrop `aria-hidden="true"`
- ESC to close sidebar and account menu
- Click outside to close
- Keyboard navigation works

---

## Data integration

### `/api/v1/dashboard` endpoint
Both `AllowanceIndicator` and `AccountMenu` load from the existing unified dashboard API:

**AllowanceIndicator reads:**
```typescript
{
  allowance: {
    remaining: number;
    limit: number;
    used: number;
    weekKey: string;
  }
}
```

**AccountMenu reads:**
```typescript
{
  plan: {
    type: "lifetime" | "monthly" | "none";
    status: string;
  }
}
```

**Benefit:** One API call per page load (both components fetch independently for resilience, but browser can cache).

---

## Testing checklist

- [x] Desktop sidebar navigation works
- [x] Mobile sidebar drawer opens/closes
- [x] Mobile backdrop closes sidebar
- [x] ESC closes sidebar
- [x] Bottom nav visible on mobile only
- [x] Active page highlighting correct
- [x] Allowance indicator loads and displays
- [x] Allowance colors respond to usage percentage
- [x] Account menu opens/closes
- [x] Account menu shows plan badge
- [x] Account menu closes on outside click
- [x] Account menu closes on ESC
- [x] Sign out redirects to homepage
- [x] Dashboard page uses new layout
- [x] Placeholder pages render correctly

---

## Files created (7)

1. `src/components/layout/DashboardLayout.tsx` (90 lines)
2. `src/components/layout/DashboardSidebar.tsx` (180 lines)
3. `src/components/layout/DashboardTopBar.tsx` (40 lines)
4. `src/components/dashboard/AllowanceIndicator.tsx` (110 lines)
5. `src/components/dashboard/AccountMenu.tsx` (230 lines)
6. `src/app/library/page.tsx` (60 lines placeholder)
7. `src/app/projects/page.tsx` (55 lines placeholder)
8. `src/app/settings/page.tsx` (55 lines placeholder)

---

## Files modified (1)

1. `src/app/dashboard/page.tsx` — Replaced `AppShell` with `DashboardLayout`

---

## Next phase: UI-4 (Library Experience)

**Goal:** Build the authenticated library browsing experience with search, filters, video grid, preview modal, and access badges.

**Scope:**
- Library search component
- Category/access filters
- Video card grid (responsive)
- Video preview modal
- Access badges (included, locked, pack)
- Empty states
- Loading skeletons

**Estimated time:** 2-3 hours

---

## Notes

- Old `AppShell` component can be deprecated after all pages migrated
- Mobile bottom nav limited to 4 items (spec guidance, thumb-reach)
- Studio pages will override layout theme to dark in Phase UI-5
- Settings billing page will show full allowance chart (Phase UI-6)
- Allowance reset countdown not implemented yet (waiting on timezone policy confirmation per spec)

---

**Phase UI-3 complete.** Authenticated app shell ready for Library, Studio, Projects, and Settings content.
