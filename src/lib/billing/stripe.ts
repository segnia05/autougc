import Stripe from "stripe";

export type { PlanConfig, SubscriptionTier } from "@/lib/billing/planCatalog";
export { BILLING_PLANS } from "@/lib/billing/planCatalog";

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    throw new Error("STRIPE_SECRET_KEY is not configured.");
  }
  return new Stripe(key, {
    apiVersion: "2025-02-24.acacia" as unknown as Stripe.LatestApiVersion,
    typescript: true,
  });
}
