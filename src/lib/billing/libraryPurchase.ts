export type LibraryPaymentEvent = "paid" | "refunded";
export type LibraryEntitlementStatus = "active" | "refunded";

export function libraryEntitlementScope(): string {
  const configured = process.env.LIBRARY_ENTITLEMENT_SCOPE?.trim();
  return configured || "reaction_library";
}

export function nextLibraryEntitlementStatus(
  current: LibraryEntitlementStatus | null,
  event: LibraryPaymentEvent,
): LibraryEntitlementStatus {
  if (event === "refunded") return "refunded";
  if (current === "refunded") return "refunded";
  return "active";
}

export type PolarCommerceClass = "subscription" | "library" | "library_unconfigured";

export function classifyPolarCommerceEvent(input: {
  eventType: string;
  productId: string | null;
  purchase: string | null;
  libraryProductId: string | null;
}): PolarCommerceClass {
  const mentionsLibrary =
    input.purchase === "library" ||
    Boolean(input.libraryProductId && input.productId === input.libraryProductId);
  if (!mentionsLibrary) return "subscription";
  if (!input.libraryProductId || input.productId !== input.libraryProductId) {
    return "library_unconfigured";
  }
  return "library";
}
