/* ================================================================== */
/*  PLATFORM COMMISSION CONFIG                                         */
/* ================================================================== */

export const COMMISSION_RATE = 0.03; // 3%

/**
 * Calculate commission + net amount from a gross total.
 */
export function calculateCommission(grossTotal: number): {
  commission: number;
  netAmount: number;
  rate: number;
} {
  const commission = +(grossTotal * COMMISSION_RATE).toFixed(2);
  const netAmount = +(grossTotal - commission).toFixed(2);
  return {
    commission,
    netAmount,
    rate: COMMISSION_RATE,
  };
}

export function formatCommissionRate(): string {
  return `${(COMMISSION_RATE * 100).toFixed(1)}%`;
}