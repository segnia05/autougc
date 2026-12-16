import { canUseReactionAsset, utcWeekKey, weeklyAllowance } from "../src/lib/billing/commercialRules";

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message);
}

const monday = new Date("2026-12-07T00:00:00.000Z");
const sunday = new Date("2026-12-13T23:00:00.000Z");
const nextMonday = new Date("2026-12-14T00:00:00.000Z");
assert(utcWeekKey(monday) === utcWeekKey(sunday), "UTC Monday starts the week");
assert(utcWeekKey(monday) !== utcWeekKey(nextMonday), "the next UTC Monday is a new week");

assert(weeklyAllowance({ launch: true, monthlyActive: false }) === 50, "lifetime allowance");
assert(weeklyAllowance({ launch: false, monthlyActive: true }) === 100, "monthly allowance");
assert(weeklyAllowance({ launch: true, monthlyActive: true }) === 100, "monthly wins when both are active");
assert(weeklyAllowance({ launch: false, monthlyActive: false }) === 0, "no plan has no allowance");

assert(canUseReactionAsset({ isAdmin: true, pool: null, hasLaunch: false, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false }), "admin can open an unclassified clip");
assert(!canUseReactionAsset({ isAdmin: false, pool: null, hasLaunch: true, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false }), "lifetime does not unlock an unclassified clip");
assert(canUseReactionAsset({ isAdmin: false, pool: "launch", hasLaunch: true, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false }), "lifetime unlocks launch clips");
assert(!canUseReactionAsset({ isAdmin: false, pool: "launch", hasLaunch: false, hasActiveSubscription: true, ownsPack: false, legacyLibrary: false }), "monthly does not unlock launch-only clips");
assert(canUseReactionAsset({ isAdmin: false, pool: "subscriber", hasLaunch: false, hasActiveSubscription: true, ownsPack: false, legacyLibrary: false }), "monthly unlocks subscriber clips");
assert(!canUseReactionAsset({ isAdmin: false, pool: "subscriber", hasLaunch: true, hasActiveSubscription: false, ownsPack: false, legacyLibrary: false }), "lifetime does not unlock subscriber clips");
assert(canUseReactionAsset({ isAdmin: false, pool: "batch", hasLaunch: false, hasActiveSubscription: false, ownsPack: true, legacyLibrary: false }), "a pack unlocks its batch");
assert(canUseReactionAsset({ isAdmin: false, pool: "launch", hasLaunch: false, hasActiveSubscription: false, ownsPack: false, legacyLibrary: true }), "an older library purchase still opens launch clips");

console.log("commercial rules passed");
