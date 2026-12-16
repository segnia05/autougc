# Phase 9 Implementation Plan: User Dashboard

**Date:** January 2025  
**Status:** Ready to implement  
**Estimated Duration:** 4-6 hours  
**Complexity:** Medium (UI-heavy with real-time data)

---

## Executive Summary

Build a comprehensive user dashboard that displays:
- Current plan and payment status
- Weekly allowance with unified usage across TikTok + Instagram
- Library access (launch/subscriber libraries, purchased packs)
- Publishing history (both platforms with post URLs)
- Connected social accounts
- Projects and exports

**Key UX Goal:** Show users how the shared allowance works across platforms and what they have access to.

---

## User Stories

### Primary User: Lifetime Customer
> "I want to see how many publishes I have left this week, what libraries I have access to, and which packs I've purchased."

**Dashboard Should Show:**
- Lifetime plan badge
- 50/week allowance with progress bar
- Launch library access ✅
- Purchased content packs (with purchase dates)
- Locked packs available for purchase
- Publishing history (TikTok + Instagram combined)

### Primary User: Monthly Subscriber
> "I want to track my 100/week allowance, see my subscription renewal date, and know when new content gets released."

**Dashboard Should Show:**
- Monthly plan badge + renewal date
- 100/week allowance with progress bar
- Subscriber library access ✅
- Automatic access to new releases
- Publishing history
- Subscription management link

### Primary User: Free/No Plan
> "I want to understand what I get with each plan and how to upgrade."

**Dashboard Should Show:**
- No active plan message
- Pricing comparison
- Clear upgrade CTA
- Preview of locked libraries

---

## Dashboard Layout

### Top Section: Plan Overview
```
┌─────────────────────────────────────────────────────────┐
│ Your Plan                                               │
│                                                         │
│ 💎 Lifetime Plan                                       │
│ Purchased: Jan 15, 2025                                │
│ $149.99 · One-time payment                             │
│                                                         │
│ [Manage Payment] [Purchase Content Pack]               │
└─────────────────────────────────────────────────────────┘
```

### Weekly Allowance Section
```
┌─────────────────────────────────────────────────────────┐
│ Weekly Publishing Allowance                             │
│                                                         │
│ 23 / 50 remaining                                      │
│ ████████████████████░░░░░░░░░░ 54% used                │
│                                                         │
│ Resets: Sunday, Jan 12 at 12:00 AM UTC                │
│                                                         │
│ 💡 Export + publish to TikTok + Instagram = 1 use     │
└─────────────────────────────────────────────────────────┘
```

### Library Access Section
```
┌─────────────────────────────────────────────────────────┐
│ Your Library Access                                     │
│                                                         │
│ ✅ Launch Library (3,000+ clips)                       │
│ 🔒 Subscriber Library (1,500+ clips) - Requires Monthly│
│                                                         │
│ Content Packs (2 purchased):                           │
│ ✅ December 2024 Pack (200 clips) - $30 · Jan 10      │
│ ✅ November 2024 Pack (180 clips) - $30 · Dec 20      │
│ 🛒 January 2025 Pack (220 clips) - $30 [Purchase]     │
│                                                         │
│ [Browse Library]                                       │
└─────────────────────────────────────────────────────────┘
```

### Connected Accounts Section
```
┌─────────────────────────────────────────────────────────┐
│ Connected Social Accounts                               │
│                                                         │
│ 🎵 TikTok                                              │
│ @myhandle · Connected Jan 5, 2025                      │
│ [Disconnect]                                           │
│                                                         │
│ 📸 Instagram                                           │
│ @myhandle · Connected Jan 8, 2025                      │
│ [Disconnect]                                           │
│                                                         │
│ [+ Connect Another Account]                            │
└─────────────────────────────────────────────────────────┘
```

### Publishing History Section
```
┌─────────────────────────────────────────────────────────┐
│ Publishing History                     [Filter: All ▾]  │
│                                                         │
│ Table:                                                  │
│ Date      | Platform  | Caption         | Status | Link│
│────────────────────────────────────────────────────────│
│ Jan 10 2PM| Instagram | My reaction...  | ✅     |[View]│
│ Jan 10 2PM| TikTok    | My reaction...  | ⏳     | -   │
│ Jan 9 11AM| TikTok    | Another clip... | ✅     |[View]│
│ Jan 8 3PM | Instagram | Funny moment... | ✅     |[View]│
│                                                         │
│ [Load More]                                            │
└─────────────────────────────────────────────────────────┘
```

### Projects & Exports Section
```
┌─────────────────────────────────────────────────────────┐
│ Your Projects                          [Filter: All ▾]  │
│                                                         │
│ Table:                                                  │
│ Title           | Created    | Status     | Actions    │
│────────────────────────────────────────────────────────│
│ Funny Reaction  | Jan 10 2PM | ✅ Exported| [Download] │
│ Epic Moment     | Jan 9 11AM | ⏳ Rendering| [Wait...]  │
│ Cool Clip       | Jan 8 3PM  | 💾 Draft   | [Edit]     │
│                                                         │
│ [Create New Project]                                   │
└─────────────────────────────────────────────────────────┘
```

---

## Implementation Tasks

### Task 1: Dashboard API Endpoint
**File:** `src/app/api/v1/dashboard/route.ts` (new)

**Purpose:** Single endpoint that returns all dashboard data

**Response Structure:**
```typescript
{
  plan: {
    type: "lifetime" | "monthly" | "none",
    status: "active" | "expired" | "canceled",
    purchasedAt?: Date,
    periodEndsAt?: Date,
    renewalDate?: Date,
    amount?: number,
    currency?: string
  },
  allowance: {
    remaining: number,
    limit: number,
    used: number,
    weekKey: string,
    resetDate: Date
  },
  library: {
    hasLaunchLibrary: boolean,
    hasSubscriberLibrary: boolean,
    purchasedPacks: Array<{
      batchId: string,
      title: string,
      assetCount: number,
      purchasedAt: Date,
      amount: number
    }>,
    availablePacks: Array<{
      batchId: string,
      title: string,
      assetCount: number,
      polarProductId: string,
      amount: number
    }>
  },
  socialAccounts: Array<{
    id: string,
    platform: "tiktok" | "instagram",
    accountHandle: string,
    connectedAt: Date,
    isActive: boolean
  }>,
  publishingHistory: Array<{
    id: string,
    videoId: string,
    platform: "tiktok" | "instagram",
    caption: string,
    scheduledFor: Date,
    publishStatus: string,
    postUrl?: string,
    platformPostId?: string
  }>,
  projects: Array<{
    id: string,
    title: string,
    createdAt: Date,
    renderStatus?: string,
    videoUrl?: string
  }>
}
```

**Implementation:**
```typescript
export async function GET(request: NextRequest) {
  // 1. Get auth context
  const authContext = await getAuthContext(request);
  if (!authContext) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const orgId = authContext.orgId;

  // 2. Fetch plan info
  const planInfo = await EntitlementService.getEntitlementCheck(orgId);

  // 3. Fetch allowance
  const allowance = await EntitlementService.getWeeklyAllowance(orgId, "UTC");

  // 4. Fetch library access
  const libraryAccess = await getLibraryAccess(orgId);

  // 5. Fetch social accounts
  const socialAccounts = await prisma.socialAccount.findMany({
    where: { organizationId: orgId, isActive: true },
    select: {
      id: true,
      platform: true,
      accountHandle: true,
      createdAt: true,
      isActive: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // 6. Fetch publishing history
  const publishingHistory = await prisma.scheduledPost.findMany({
    where: { organizationId: orgId },
    select: {
      id: true,
      videoId: true,
      caption: true,
      scheduledFor: true,
      publishStatus: true,
      postUrl: true,
      platformPostId: true,
      socialAccount: {
        select: {
          platform: true,
        },
      },
    },
    orderBy: { scheduledFor: "desc" },
    take: 50,
  });

  // 7. Fetch projects
  const projects = await prisma.videoProject.findMany({
    where: { organizationId: orgId, type: "reaction" },
    select: {
      id: true,
      title: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  // 8. Return combined response
  return NextResponse.json({
    plan: formatPlanInfo(planInfo),
    allowance,
    library: libraryAccess,
    socialAccounts,
    publishingHistory: publishingHistory.map(post => ({
      ...post,
      platform: post.socialAccount.platform,
    })),
    projects,
  });
}
```

---

### Task 2: Dashboard Page Component
**File:** `src/app/dashboard/page.tsx` (modify existing or create)

**Key Components:**
1. **PlanOverviewCard** - Shows current plan, purchase date, renewal
2. **AllowanceProgressCard** - Progress bar, remaining count, reset date
3. **LibraryAccessCard** - Launch/subscriber libraries, content packs
4. **SocialAccountsCard** - Connected accounts with disconnect buttons
5. **PublishingHistoryTable** - Sortable, filterable table
6. **ProjectsTable** - Projects with status and actions

**Implementation Pattern:**
```typescript
export default async function DashboardPage() {
  // Server component - fetch data
  const session = await auth();
  if (!session) redirect("/sign-in");

  const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/v1/dashboard`, {
    headers: {
      Cookie: cookies().toString(),
    },
  });

  const data = await response.json();

  return (
    <div className="container mx-auto py-8 space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      
      <PlanOverviewCard plan={data.plan} />
      <AllowanceProgressCard allowance={data.allowance} />
      <LibraryAccessCard library={data.library} />
      <SocialAccountsCard accounts={data.socialAccounts} />
      <PublishingHistoryTable history={data.publishingHistory} />
      <ProjectsTable projects={data.projects} />
    </div>
  );
}
```

---

### Task 3: UI Components

#### AllowanceProgressCard
```typescript
function AllowanceProgressCard({ allowance }: { allowance: AllowanceInfo }) {
  const percentage = ((allowance.used / allowance.limit) * 100).toFixed(0);
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Publishing Allowance</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between items-baseline">
            <span className="text-3xl font-bold">{allowance.remaining}</span>
            <span className="text-muted-foreground">/ {allowance.limit} remaining</span>
          </div>
          
          <Progress value={parseInt(percentage)} className="h-3" />
          
          <p className="text-sm text-muted-foreground">
            {allowance.used} used · Resets {formatResetDate(allowance.resetDate)}
          </p>
          
          <Alert>
            <Lightbulb className="h-4 w-4" />
            <AlertDescription>
              Export + publish to TikTok + Instagram = 1 use (shared allowance)
            </AlertDescription>
          </Alert>
        </div>
      </CardContent>
    </Card>
  );
}
```

#### LibraryAccessCard
```typescript
function LibraryAccessCard({ library }: { library: LibraryAccess }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Library Access</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Launch Library */}
        <div className="flex items-center gap-3">
          {library.hasLaunchLibrary ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <Lock className="h-5 w-5 text-gray-400" />
          )}
          <div>
            <p className="font-medium">Launch Library</p>
            <p className="text-sm text-muted-foreground">3,000+ reaction clips</p>
          </div>
        </div>

        {/* Subscriber Library */}
        <div className="flex items-center gap-3">
          {library.hasSubscriberLibrary ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <Lock className="h-5 w-5 text-gray-400" />
          )}
          <div>
            <p className="font-medium">Subscriber Library</p>
            <p className="text-sm text-muted-foreground">
              1,500+ clips · {library.hasSubscriberLibrary ? "Active" : "Requires Monthly plan"}
            </p>
          </div>
        </div>

        {/* Content Packs */}
        {library.purchasedPacks.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <p className="font-medium mb-2">Content Packs ({library.purchasedPacks.length})</p>
            {library.purchasedPacks.map(pack => (
              <div key={pack.batchId} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>{pack.title}</span>
                <span className="text-muted-foreground">
                  ({pack.assetCount} clips) · ${pack.amount}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Available Packs */}
        {library.availablePacks.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <p className="font-medium mb-2">Available for Purchase</p>
            {library.availablePacks.map(pack => (
              <div key={pack.batchId} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4" />
                  <span className="text-sm">{pack.title}</span>
                  <span className="text-sm text-muted-foreground">
                    ({pack.assetCount} clips)
                  </span>
                </div>
                <Button size="sm" variant="outline">
                  Purchase · ${pack.amount}
                </Button>
              </div>
            ))}
          </div>
        )}

        <Button className="w-full mt-4">
          <Library className="mr-2 h-4 w-4" />
          Browse Library
        </Button>
      </CardContent>
    </Card>
  );
}
```

#### PublishingHistoryTable
```typescript
function PublishingHistoryTable({ history }: { history: PublishingHistory[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Publishing History</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Platform</TableHead>
              <TableHead>Caption</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Link</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {history.map(post => (
              <TableRow key={post.id}>
                <TableCell>{formatDate(post.scheduledFor)}</TableCell>
                <TableCell>
                  <Badge variant={post.platform === "tiktok" ? "default" : "secondary"}>
                    {post.platform === "tiktok" ? "🎵 TikTok" : "📸 Instagram"}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-xs truncate">{post.caption}</TableCell>
                <TableCell>
                  <StatusBadge status={post.publishStatus} />
                </TableCell>
                <TableCell>
                  {post.postUrl ? (
                    <a href={post.postUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="ghost">View</Button>
                    </a>
                  ) : (
                    <span className="text-muted-foreground text-sm">-</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
```

---

### Task 4: Helper Functions

**File:** `src/lib/dashboard/helpers.ts` (new)

```typescript
export function formatResetDate(resetDate: Date): string {
  const now = new Date();
  const diff = resetDate.getTime() - now.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  if (days > 1) {
    return `in ${days} days`;
  } else if (days === 1) {
    return `tomorrow`;
  } else if (hours > 1) {
    return `in ${hours} hours`;
  } else {
    return `soon`;
  }
}

export function formatPlanInfo(entitlement: EntitlementCheck) {
  if (entitlement.isLifetime) {
    return {
      type: "lifetime" as const,
      status: "active" as const,
      title: "Lifetime Plan",
      description: "$149.99 · One-time payment",
    };
  } else if (entitlement.isMonthlyActive) {
    return {
      type: "monthly" as const,
      status: "active" as const,
      title: "Monthly Plan",
      description: "$50/month · Renews " + formatDate(entitlement.periodEndsAt!),
    };
  } else {
    return {
      type: "none" as const,
      status: "inactive" as const,
      title: "No Active Plan",
      description: "Upgrade to access the library",
    };
  }
}
```

---

## UI States

### Loading State
```typescript
<DashboardSkeleton />
// Shows skeleton cards with animated placeholders
```

### Empty State (No Plan)
```typescript
<Card>
  <CardContent className="py-12 text-center">
    <Package className="mx-auto h-12 w-12 text-muted-foreground" />
    <h3 className="mt-4 text-lg font-semibold">No Active Plan</h3>
    <p className="mt-2 text-muted-foreground">
      Get access to 3,000+ reaction clips and start creating
    </p>
    <Button className="mt-4" asChild>
      <Link href="/pricing">View Plans</Link>
    </Button>
  </CardContent>
</Card>
```

### Error State
```typescript
<Alert variant="destructive">
  <AlertCircle className="h-4 w-4" />
  <AlertTitle>Failed to load dashboard</AlertTitle>
  <AlertDescription>
    Please try refreshing the page. If the problem persists, contact support.
  </AlertDescription>
</Alert>
```

---

## Accessibility

- ✅ Semantic HTML (`<main>`, `<section>`, `<table>`)
- ✅ ARIA labels for progress bars
- ✅ Keyboard navigation for all interactive elements
- ✅ Focus indicators on buttons/links
- ✅ Alt text for platform icons
- ✅ Screen reader announcements for status changes

---

## Responsive Design

**Mobile (< 768px):**
- Stack cards vertically
- Hide table columns (show only essential: date, platform, status)
- Condensed allowance display

**Tablet (768px - 1024px):**
- 2-column grid for cards
- Full table with horizontal scroll

**Desktop (> 1024px):**
- 3-column grid for top cards
- Full-width table
- Sidebar navigation

---

## Success Criteria

### Functional
- [ ] Dashboard loads within 2 seconds
- [ ] Plan info accurate for all plan types
- [ ] Allowance shows unified usage (TikTok + Instagram)
- [ ] Publishing history shows both platforms
- [ ] Connected accounts display correctly
- [ ] All links and buttons work

### UI/UX
- [ ] Progress bar accurately represents usage
- [ ] Shared allowance explanation visible
- [ ] Empty states for no data
- [ ] Loading skeletons during fetch
- [ ] Error states handled gracefully

### Accessibility
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] WCAG 2.2 AA compliant
- [ ] Focus indicators visible

---

## Estimated Timeline

- **Task 1:** Dashboard API endpoint - 1.5 hours
- **Task 2:** Dashboard page component - 1 hour
- **Task 3:** UI components - 2 hours
- **Task 4:** Helper functions & polish - 1 hour
- **Testing & Responsive:** 0.5 hours

**Total:** ~6 hours

---

**Ready to implement:** Yes  
**Blockers:** None  
**Dependencies:** Phases 1-8B complete (entitlements, allowances, publishing)
