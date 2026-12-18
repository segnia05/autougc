export const COMMERCIAL_POLICY = {
  id: "active",
  weekTimezone: "UTC",
  weekStartsOn: "monday",
  weekStartsAt: "00:00",
  refundBehavior: "revoke_future_access_keep_completed_renders",
} as const;

export type CommercialPolicy = typeof COMMERCIAL_POLICY;
