export function refundDecision(input: { hasCharge: boolean; hasRefund: boolean }): "refund" | "skip" {
  if (!input.hasCharge || input.hasRefund) return "skip";
  return "refund";
}
