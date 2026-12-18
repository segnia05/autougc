export type AssetPool = "launch" | "subscriber" | "batch" | null;

/** Week key for the stored policy: Monday 00:00 UTC. */
export function utcWeekKey(date: Date): string {
  const utc = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** Monthly wins when both plans are active. Packs do not add allowance. The week boundary is commercial policy, Monday 00:00 UTC. */
export function weeklyAllowance(input: { launch: boolean; monthlyActive: boolean }): number {
  if (input.monthlyActive) return 100;
  if (input.launch) return 50;
  return 0;
}

export function canUseReactionAsset(input: {
  isAdmin: boolean;
  pool: AssetPool;
  hasLaunch: boolean;
  hasActiveSubscription: boolean;
  ownsPack: boolean;
  legacyLibrary: boolean;
}): boolean {
  if (input.isAdmin) return true;
  if (input.pool === "launch") return input.hasLaunch || input.legacyLibrary;
  if (input.pool === null) return input.legacyLibrary;
  if (input.pool === "subscriber") return input.hasActiveSubscription;
  return input.ownsPack || input.hasActiveSubscription;
}
