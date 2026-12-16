/**
 * Dashboard Helper Functions
 * 
 * Utilities for formatting dashboard data for display
 */

/**
 * Format date relative to now (e.g., "2 hours ago", "in 3 days")
 */
export function formatRelativeDate(date: Date | string): string {
  const now = new Date();
  const target = typeof date === 'string' ? new Date(date) : date;
  const diffMs = target.getTime() - now.getTime();
  const diffSeconds = Math.floor(Math.abs(diffMs) / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  const isPast = diffMs < 0;

  if (diffSeconds < 60) {
    return "just now";
  } else if (diffMinutes < 60) {
    return isPast
      ? `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`
      : `in ${diffMinutes} minute${diffMinutes === 1 ? "" : "s"}`;
  } else if (diffHours < 24) {
    return isPast
      ? `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`
      : `in ${diffHours} hour${diffHours === 1 ? "" : "s"}`;
  } else if (diffDays < 7) {
    return isPast
      ? `${diffDays} day${diffDays === 1 ? "" : "s"} ago`
      : `in ${diffDays} day${diffDays === 1 ? "" : "s"}`;
  } else {
    return target.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: target.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
  }
}

/**
 * Format reset date for allowance display
 */
export function formatResetDate(resetDate: Date | string): string {
  const now = new Date();
  const target = typeof resetDate === 'string' ? new Date(resetDate) : resetDate;
  const diffMs = target.getTime() - now.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 0) {
    return "soon"; // Already passed, should reset soon
  } else if (diffHours < 1) {
    return "in less than an hour";
  } else if (diffHours < 24) {
    return `in ${diffHours} hour${diffHours === 1 ? "" : "s"}`;
  } else if (diffDays === 1) {
    return "tomorrow";
  } else if (diffDays < 7) {
    return `in ${diffDays} days`;
  } else {
    return target.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
  }
}

/**
 * Format currency amount
 */
export function formatCurrency(amount: number, currency: string = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount);
}

/**
 * Format publish status for display
 */
export function formatPublishStatus(status: string): {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  icon?: string;
} {
  switch (status) {
    case "published":
      return { label: "Published", variant: "default", icon: "✅" };
    case "processing":
      return { label: "Processing", variant: "secondary", icon: "⏳" };
    case "pending":
      return { label: "Pending", variant: "outline", icon: "⏱" };
    case "failed":
      return { label: "Failed", variant: "destructive", icon: "❌" };
    default:
      return { label: status, variant: "outline" };
  }
}

/**
 * Format platform name and icon
 */
export function formatPlatform(platform: string): {
  name: string;
  icon: string;
  color: string;
} {
  switch (platform.toLowerCase()) {
    case "tiktok":
      return { name: "TikTok", icon: "🎵", color: "bg-black text-white" };
    case "instagram":
      return { name: "Instagram", icon: "📸", color: "bg-gradient-to-br from-purple-600 to-pink-600 text-white" };
    case "youtube":
      return { name: "YouTube", icon: "▶️", color: "bg-red-600 text-white" };
    default:
      return { name: platform, icon: "📱", color: "bg-gray-600 text-white" };
  }
}

/**
 * Calculate allowance percentage
 */
export function calculateAllowancePercentage(used: number, limit: number): number {
  if (limit === 0) return 0;
  return Math.round((used / limit) * 100);
}

/**
 * Get allowance status color
 */
export function getAllowanceStatusColor(percentage: number): string {
  if (percentage < 50) {
    return "bg-green-500"; // Plenty remaining
  } else if (percentage < 80) {
    return "bg-yellow-500"; // Getting low
  } else if (percentage < 100) {
    return "bg-orange-500"; // Almost exhausted
  } else {
    return "bg-red-500"; // Exhausted
  }
}

/**
 * Format video duration (seconds to MM:SS)
 */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + "...";
}

/**
 * Format file size (bytes to human-readable)
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
}

/**
 * Get plan badge color and text
 */
export function getPlanBadge(planType: string): {
  label: string;
  variant: "default" | "secondary" | "destructive" | "outline";
  icon: string;
} {
  switch (planType) {
    case "lifetime":
      return { label: "Lifetime", variant: "default", icon: "💎" };
    case "monthly":
      return { label: "Monthly", variant: "secondary", icon: "🔄" };
    case "none":
      return { label: "Free", variant: "outline", icon: "📦" };
    default:
      return { label: planType, variant: "outline", icon: "📦" };
  }
}

/**
 * Format caption for display (truncate if too long)
 */
export function formatCaption(caption: string, maxLength: number = 50): string {
  if (caption.length <= maxLength) return caption;
  return caption.substring(0, maxLength) + "...";
}

/**
 * Check if date is recent (within last 24 hours)
 */
export function isRecent(date: Date | string): boolean {
  const now = new Date();
  const target = typeof date === 'string' ? new Date(date) : date;
  const diffHours = (now.getTime() - target.getTime()) / (1000 * 60 * 60);
  return diffHours < 24;
}

/**
 * Sort publishing history by date (most recent first)
 */
export function sortPublishingHistory<T extends { scheduledFor: string }>(
  history: T[]
): T[] {
  return [...history].sort((a, b) => {
    return new Date(b.scheduledFor).getTime() - new Date(a.scheduledFor).getTime();
  });
}

/**
 * Group publishing history by date
 */
export function groupByDate<T extends { scheduledFor: string }>(
  items: T[]
): Record<string, T[]> {
  const grouped: Record<string, T[]> = {};
  
  items.forEach(item => {
    const date = new Date(item.scheduledFor);
    const dateKey = date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(item);
  });
  
  return grouped;
}
