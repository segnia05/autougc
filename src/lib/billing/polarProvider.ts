import { createPolar } from "@polar-sh/sdk/2026-10";
import { Webhook } from "svix";
// Polar's SDK checkout types do not match the payload this integration sends.
/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  BillingTier,
  CheckoutSessionParams,
  CheckoutSessionResult,
  CustomerPortalParams,
  CustomerPortalResult,
  NormalizedPlan,
  WebhookProcessingResult,
} from "./types";
import { prisma } from "@/db/client";
import { cacheManager } from "@/lib/cache/cacheManager";
import { applyLibraryPayment } from "./libraryEntitlement";
import { grantCommercialEntitlement, rememberWebhook } from "./grantCommercialEntitlement";
import { classifyPolarCommerceEvent } from "./libraryPurchase";
import { WebhookIdempotencyService } from "@/lib/services/WebhookIdempotencyService";
import { EntitlementService } from "@/lib/services/EntitlementService";

// In-memory catalog cache with 1-hour TTL
let cachedPlans: NormalizedPlan[] | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60 * 60 * 1000;

function getPolarClient() {
  const token = process.env.POLAR_ACCESS_TOKEN || "";
  const isProd = process.env.POLAR_ENVIRONMENT === "production";
  return createPolar({
    accessToken: token,
    environment: isProd ? "production" : "sandbox",
  });
}

const TIER_ALLOWANCES: Record<BillingTier, number> = {
  starter: 20,
  growth: 60,
  scale: 150,
};

const DEFAULT_TIER_CONFIG: Record<
  BillingTier,
  { name: string; price: number; description: string; popular?: boolean }
> = {
  starter: {
    name: "Starter",
    price: 4900,
    description: "For one founder exporting reaction clips.",
  },
  growth: {
    name: "Growth",
    price: 8900,
    description: "For a team publishing reaction clips every week.",
    popular: true,
  },
  scale: {
    name: "Scale",
    price: 19900,
    description: "For a higher volume of reaction exports.",
  },
};

/**
 * Inspects environment variables to verify Polar credentials and product IDs.
 */
export function getPolarConfigurationStatus(): {
  isConfigured: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (!process.env.POLAR_ACCESS_TOKEN) {
    missing.push("POLAR_ACCESS_TOKEN");
  }
  if (!process.env.POLAR_PRODUCT_STARTER_ID) {
    missing.push("POLAR_PRODUCT_STARTER_ID");
  }
  if (!process.env.POLAR_PRODUCT_GROWTH_ID) {
    missing.push("POLAR_PRODUCT_GROWTH_ID");
  }
  if (!process.env.POLAR_PRODUCT_SCALE_ID) {
    missing.push("POLAR_PRODUCT_SCALE_ID");
  }

  return {
    isConfigured: missing.length === 0,
    missing,
  };
}

/**
 * Dynamically fetches billing plans from Polar API using product IDs and access token.
 * Returns empty array if product IDs or credentials are not configured.
 */
export async function fetchPolarPlans(): Promise<NormalizedPlan[]> {
  const status = getPolarConfigurationStatus();
  if (!status.isConfigured) {
    return [];
  }

  const now = Date.now();
  if (cachedPlans && now - lastFetchTime < CACHE_TTL_MS) {
    return cachedPlans;
  }

  const token = process.env.POLAR_ACCESS_TOKEN;
  const isMockOrUnconfigured =
    !token ||
    token.startsWith("polar_at_mock") ||
    token.startsWith("polar_at_sandbox_test");

  const tierProductMap: Array<{ tier: BillingTier; envVar: string | undefined }> = [
    { tier: "starter", envVar: process.env.POLAR_PRODUCT_STARTER_ID },
    { tier: "growth", envVar: process.env.POLAR_PRODUCT_GROWTH_ID },
    { tier: "scale", envVar: process.env.POLAR_PRODUCT_SCALE_ID },
  ];

  const plans: NormalizedPlan[] = [];

  for (const { tier, envVar } of tierProductMap) {
    const defaultMeta = DEFAULT_TIER_CONFIG[tier];
    const allowance = TIER_ALLOWANCES[tier];

    if (!isMockOrUnconfigured && envVar) {
      try {
        const client = getPolarClient();
        const product = await client.products.get(envVar);

        if (product) {
          const prices = (product as any).prices || [];
          const primaryPrice = prices[0];
          const amountCents = primaryPrice?.amount ?? defaultMeta.price;
          const currency = (primaryPrice?.currency ?? "usd").toUpperCase();
          const formatted = new Intl.NumberFormat("en-US", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
          }).format(amountCents / 100);

          const features = (product as any).benefits?.map(
            (b: any) => b.description || b.name
          ) ?? [
            `${allowance} reaction exports per month`,
            "Text from your website or your own words",
            "Download the MP4",
            "Schedule a post after the export",
          ];

          plans.push({
            planTier: tier,
            name: product.name || defaultMeta.name,
            description: product.description || defaultMeta.description,
            amountCents,
            formattedPrice: formatted,
            currency,
            billingInterval: primaryPrice?.recurringInterval || "month",
            creditsMonthlyAllowance: allowance,
            features,
            provider: "polar",
            productId: product.id,
            priceId: primaryPrice?.id || `price_${tier}`,
            popular: defaultMeta.popular,
          });
          continue;
        }
      } catch (err) {
        console.warn(`Polar API product fetch failed for ${tier} (${envVar}), using resilient fallback:`, err);
      }
    }

    // Resilient fallback when API is offline or testing with sandbox credentials
    const formatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(defaultMeta.price / 100);

    plans.push({
      planTier: tier,
      name: defaultMeta.name,
      description: defaultMeta.description,
      amountCents: defaultMeta.price,
      formattedPrice: formatted,
      currency: "USD",
      billingInterval: "month",
      creditsMonthlyAllowance: allowance,
      features: [
        `${allowance} reaction exports per month`,
        "Text from your website or your own words",
        "Download the MP4",
        "Schedule a post after the export",
      ],
      provider: "polar",
      productId: envVar || `prod_polar_${tier}`,
      priceId: `price_polar_${tier}`,
      popular: defaultMeta.popular,
    });
  }

  cachedPlans = plans;
  lastFetchTime = now;
  return plans;
}

/**
 * Creates an authenticated Polar Checkout Session for the selected plan tier.
 */
export async function createPolarCheckoutSession(
  params: CheckoutSessionParams
): Promise<CheckoutSessionResult> {
  const status = getPolarConfigurationStatus();
  if (!status.isConfigured) {
    throw new Error(`Polar is not configured. Missing: ${status.missing.join(", ")}`);
  }
  const plans = await fetchPolarPlans();
  const targetPlan = plans.find((p) => p.planTier === params.planTier);

  if (!targetPlan) {
    throw new Error(`Plan tier ${params.planTier} not found in Polar catalog`);
  }

  const token = process.env.POLAR_ACCESS_TOKEN;
  const isMock = !token || token.startsWith("polar_at_mock") || token.startsWith("polar_at_sandbox_test");

  if (isMock) {
    throw new Error("Polar checkout is not configured.");
  }

  const client = getPolarClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const session = await (client.checkouts as any).create({
    productId: targetPlan.productId,
    customerEmail: params.email,
    externalCustomerId: params.orgId,
    metadata: {
      organizationId: params.orgId,
      userId: params.userId,
      planTier: params.planTier,
    },
    successUrl: params.returnUrl || `${appUrl}/dashboard?billing=success&session_id={CHECKOUT_ID}`,
  });

  if (!session?.url) {
    throw new Error("Polar did not return a checkout URL.");
  }

  return {
    checkoutUrl: session.url,
    sessionId: session.id,
    provider: "polar",
  };
}

export async function createLibraryCheckoutSession(params: {
  orgId: string;
  userId: string;
  email?: string;
  returnUrl: string;
}): Promise<CheckoutSessionResult> {
  const token = process.env.POLAR_ACCESS_TOKEN || "";
  const productId = process.env.POLAR_LIBRARY_PRODUCT_ID || "";
  if (!token || !productId || token.startsWith("polar_at_mock") || token.startsWith("polar_at_sandbox_test")) {
    throw new Error("Library checkout is not configured. Set POLAR_ACCESS_TOKEN and POLAR_LIBRARY_PRODUCT_ID.");
  }

  const client = getPolarClient();
  const session = await (client.checkouts as any).create({
    productId,
    customerEmail: params.email,
    externalCustomerId: params.orgId,
    metadata: {
      organizationId: params.orgId,
      userId: params.userId,
      purchase: "library",
    },
    successUrl: params.returnUrl,
  });

  if (!session?.url) {
    throw new Error("Polar did not return a library checkout URL.");
  }

  return {
    checkoutUrl: session.url,
    sessionId: session.id,
    provider: "polar",
  };
}

export async function createOfferCheckoutSession(params: {
  orgId: string;
  userId: string;
  email?: string;
  offer: "lifetime" | "monthly";
  returnUrl: string;
}): Promise<CheckoutSessionResult> {
  const token = process.env.POLAR_ACCESS_TOKEN || "";
  const productId = params.offer === "lifetime"
    ? process.env.POLAR_LIFETIME_PRODUCT_ID || ""
    : process.env.POLAR_MONTHLY_PRODUCT_ID || "";
  if (!token || !productId || token.startsWith("polar_at_mock") || token.startsWith("polar_at_sandbox_test")) {
    throw new Error(`${params.offer} checkout is not configured in Polar yet.`);
  }
  const client = getPolarClient();
  const session = await (client.checkouts as any).create({
    productId,
    customerEmail: params.email,
    externalCustomerId: params.orgId,
    metadata: {
      organizationId: params.orgId,
      userId: params.userId,
      purchase: params.offer,
    },
    successUrl: params.returnUrl,
  });
  if (!session?.url) throw new Error("Polar did not return a checkout URL.");
  return { checkoutUrl: session.url, sessionId: session.id, provider: "polar" };
}

export async function createPackCheckoutSession(params: {
  orgId: string;
  userId: string;
  email?: string;
  productId: string;
  batchId: string;
  returnUrl: string;
}): Promise<CheckoutSessionResult> {
  const token = process.env.POLAR_ACCESS_TOKEN || "";
  if (!token || !params.productId || token.startsWith("polar_at_mock") || token.startsWith("polar_at_sandbox_test")) {
    throw new Error("Pack checkout is not configured in Polar yet.");
  }
  const client = getPolarClient();
  const session = await (client.checkouts as any).create({
    productId: params.productId,
    customerEmail: params.email,
    externalCustomerId: params.orgId,
    metadata: {
      organizationId: params.orgId,
      userId: params.userId,
      purchase: "pack",
      batchId: params.batchId,
    },
    successUrl: params.returnUrl,
  });
  if (!session?.url) throw new Error("Polar did not return a checkout URL.");
  return { checkoutUrl: session.url, sessionId: session.id, provider: "polar" };
}

/**
 * Creates an authenticated Polar Customer Portal Session for managing subscriptions.
 */
export async function createPolarCustomerPortalSession(
  params: CustomerPortalParams
): Promise<CustomerPortalResult> {
  const status = getPolarConfigurationStatus();
  if (!status.isConfigured) {
    throw new Error(`Polar is not configured. Missing: ${status.missing.join(", ")}`);
  }
  const token = process.env.POLAR_ACCESS_TOKEN;
  const isMock = !token || token.startsWith("polar_at_mock") || token.startsWith("polar_at_sandbox_test");

  if (isMock) {
    return {
      portalUrl: `https://sandbox.polar.sh/portal/customer_mock_${params.orgId.slice(-6)}`,
      provider: "polar",
    };
  }

  try {
    const client = getPolarClient();
    const session = await (client.customerSessions as any).create({
      externalCustomerId: params.orgId,
    });

    return {
      portalUrl: session.customerPortalUrl || `https://polar.sh/portal/${params.orgId}`,
      provider: "polar",
    };
  } catch (err) {
    console.warn("Polar customer session creation fallback:", err);
    return {
      portalUrl: `https://polar.sh/portal?customer=${params.orgId}`,
      provider: "polar",
    };
  }
}

/**
 * Validates Svix-signed Polar webhooks and applies atomic state & credit updates.
 * Uses WebhookIdempotencyService for duplicate prevention.
 */
export async function processPolarWebhook(
  rawBody: string,
  headers: Record<string, string | null>
): Promise<WebhookProcessingResult> {
  const webhookId = headers["webhook-id"] || "";
  const timestamp = headers["webhook-timestamp"] || "";
  const signature = headers["webhook-signature"] || "";

  if (!webhookId || !signature) {
    return {
      handled: false,
      provider: "polar",
      eventType: "unknown",
      error: "Missing required Svix webhook headers (webhook-id or webhook-signature)",
    };
  }

  const webhookSecret = process.env.POLAR_WEBHOOK_SECRET || "";
  if (!webhookSecret) {
    return {
      handled: false,
      provider: "polar",
      eventType: "unknown",
      error: "Polar webhook secret is not configured",
    };
  }

  let payload: any;
  try {
    const wh = new Webhook(webhookSecret);
    wh.verify(rawBody, {
      "webhook-id": webhookId,
      "webhook-timestamp": timestamp,
      "webhook-signature": signature,
    });
    payload = JSON.parse(rawBody);
  } catch {
    return {
      handled: false,
      provider: "polar",
      eventType: "unknown",
      error: "Invalid Polar webhook signature",
    };
  }

  // Idempotency check using WebhookIdempotencyService
  const eventType = payload.type || "unknown";
  const alreadyProcessed = await WebhookIdempotencyService.wasProcessed("polar", webhookId);
  if (alreadyProcessed) {
    return {
      handled: true,
      provider: "polar",
      eventType,
      organizationId: payload.data?.metadata?.organizationId,
      skipped: true,
      reason: "duplicate_event",
    };
  }

  const data = payload.data || {};
  const productId = data.product_id || data.product?.id || data.productId || null;
  const lifetimeProductId = process.env.POLAR_LIFETIME_PRODUCT_ID || "";
  const monthlyProductId = process.env.POLAR_MONTHLY_PRODUCT_ID || "";
  const packBatch = productId
    ? await prisma.releaseBatch.findFirst({ where: { polarProductId: String(productId) }, select: { id: true } })
    : null;
  const offer =
    productId && lifetimeProductId && productId === lifetimeProductId ? "lifetime"
    : productId && monthlyProductId && productId === monthlyProductId ? "monthly"
    : packBatch ? "pack"
    : null;

  if (offer) {
    const organizationId = data.metadata?.organizationId || data.customer?.external_id || data.external_customer_id;
    if (!organizationId || !data.id) {
      return { handled: false, provider: "polar", eventType: eventType || offer, error: "Payment is missing a workspace id or order id." };
    }
    
    if (eventType === "order.paid" || eventType === "order.refunded" || eventType === "subscription.canceled" || eventType === "subscription.cycled") {
      if (offer === "pack") {
        const packCheck = await EntitlementService.getEntitlementCheck(String(organizationId));
        if (eventType === "order.paid" && !packCheck.isLifetime) {
          await WebhookIdempotencyService.checkAndRecordEvent("polar", webhookId, eventType || offer, payload);
          return {
            handled: true,
            provider: "polar" as const,
            eventType,
            organizationId: String(organizationId),
            skipped: true,
            reason: "content_pack_requires_lifetime",
          };
        }
        await grantCommercialEntitlement({
          organizationId: String(organizationId),
          providerEventId: String(data.id),
          kind: "content_pack",
          batchId: packBatch?.id,
          refunded: eventType === "order.refunded",
        });
      } else if (offer === "lifetime") {
        await grantCommercialEntitlement({
          organizationId: String(organizationId),
          providerEventId: String(data.id),
          kind: "launch_library",
          refunded: eventType === "order.refunded",
        });
      } else {
        // Monthly subscription
        const periodEnd = data.current_period_end ? new Date(data.current_period_end) : null;
        if (eventType === "subscription.canceled" || eventType === "subscription.cycled" || eventType === "order.paid") {
          await prisma.commercialEntitlement.updateMany({
            where: { organizationId: String(organizationId), kind: "subscription_library", status: { in: ["active", "expired"] } },
            data: {
              periodEndsAt: periodEnd,
              status: eventType === "subscription.canceled" && (!periodEnd || periodEnd <= new Date()) ? "expired" : "active",
            },
          });
        }
        if (eventType === "order.paid" || eventType === "order.refunded") {
          await grantCommercialEntitlement({
            organizationId: String(organizationId),
            providerEventId: String(data.id),
            kind: "subscription_library",
            periodEndsAt: periodEnd,
            refunded: eventType === "order.refunded",
          });
        }
      }
      
      // Mark webhook as processed using WebhookIdempotencyService
      await WebhookIdempotencyService.checkAndRecordEvent("polar", webhookId, eventType || offer || "unknown", payload);

      // Validate entitlement was created correctly
      if (eventType === "order.paid") {
        const check = await EntitlementService.getEntitlementCheck(String(organizationId));
        if (!check.hasAccess && !check.isLifetime && !check.isMonthlyActive) {
          console.error(`Webhook ${webhookId}: Entitlement check failed after ${offer} purchase for org ${organizationId}`);
        }
      }
    }
    
    return { handled: true, provider: "polar", eventType: eventType || offer, organizationId: String(organizationId) };
  }

  const libraryClass = classifyPolarCommerceEvent({
    eventType: eventType || "",
    productId: data.product_id || data.product?.id || data.productId || null,
    purchase: typeof data.metadata?.purchase === "string" ? data.metadata.purchase : null,
    libraryProductId: process.env.POLAR_LIBRARY_PRODUCT_ID || null,
  });

  if (libraryClass === "library" || libraryClass === "library_unconfigured") {
    if (libraryClass === "library_unconfigured") {
      return {
        handled: false,
        provider: "polar",
        eventType: eventType || "library",
        error: "Library product is not configured. No credits were granted.",
      };
    }
    const libraryOrgId = data.metadata?.organizationId || data.customer?.external_id || data.external_customer_id;
    if (eventType === "order.paid" || eventType === "order.refunded") {
      if (!libraryOrgId || !data.id) {
        return {
          handled: false,
          provider: "polar",
          eventType,
          error: "Library payment is missing a workspace id or order id.",
        };
      }
      await applyLibraryPayment({
        organizationId: String(libraryOrgId),
        providerOrderId: String(data.id),
        event: eventType === "order.paid" ? "paid" : "refunded",
      });
      
      // Mark webhook as processed
      await WebhookIdempotencyService.checkAndRecordEvent("polar", webhookId, eventType || "unknown", payload);
    }
    return {
      handled: true,
      provider: "polar",
      eventType: eventType || "library",
      organizationId: libraryOrgId ? String(libraryOrgId) : undefined,
    };
  }

  await WebhookIdempotencyService.checkAndRecordEvent("polar", webhookId, eventType || "ignored", payload);
  return {
    handled: true,
    provider: "polar",
    eventType: eventType || "ignored",
    skipped: true,
    reason: "legacy_credit_plans_retired",
  };
}
