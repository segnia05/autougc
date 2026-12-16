export function isPlatformAdmin(clerkUserId: string | null | undefined): boolean {
  if (!clerkUserId) return false;
  const allowlist = (process.env.PLATFORM_ADMIN_CLERK_USER_IDS ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  return allowlist.includes(clerkUserId);
}
