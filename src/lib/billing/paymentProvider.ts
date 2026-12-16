import {
  CheckoutSessionParams,
  CheckoutSessionResult,
  CustomerPortalParams,
  CustomerPortalResult,
  PaymentProviderType,
} from "./types";
import {
  fetchPolarPlans,
  createPolarCheckoutSession,
  createPolarCustomerPortalSession,
  getPolarConfigurationStatus,
} from "./polarProvider";

/** Polar is the only billing provider. Paddle and Stripe do not grant credits. */
export function getActivePaymentProviderName(): PaymentProviderType {
  return "polar";
}

export interface ActiveConfigurationStatus {
  isConfigured: boolean;
  provider: PaymentProviderType;
  missing: string[];
}

export function getActiveConfigurationStatus(): ActiveConfigurationStatus {
  const status = getPolarConfigurationStatus();
  return {
    isConfigured: status.isConfigured,
    provider: "polar",
    missing: status.missing,
  };
}

export async function fetchActiveBillingPlans() {
  const status = getActiveConfigurationStatus();
  if (!status.isConfigured) {
    return {
      provider: "polar" as const,
      isConfigured: false,
      missing: status.missing,
      plans: [],
    };
  }
  const plans = await fetchPolarPlans();
  return {
    provider: "polar" as const,
    isConfigured: plans.length > 0,
    missing: status.missing,
    plans,
  };
}

export async function createActiveCheckoutSession(
  params: CheckoutSessionParams
): Promise<CheckoutSessionResult> {
  return createPolarCheckoutSession(params);
}

export async function createActivePortalSession(
  params: CustomerPortalParams
): Promise<CustomerPortalResult> {
  return createPolarCustomerPortalSession(params);
}
