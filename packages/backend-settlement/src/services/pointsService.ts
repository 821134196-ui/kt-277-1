const POINTS_PER_YUAN = 1;
const POINTS_DEDUCTION_RATE = 100;

export function calculateEarnedPoints(amount: number): number {
  if (amount <= 0) return 0;
  return Math.floor(amount * POINTS_PER_YUAN);
}

export function calculatePointsDeduction(points: number): number {
  if (points <= 0) return 0;
  return points / POINTS_DEDUCTION_RATE;
}

export function calculateRequiredPoints(amount: number): number {
  if (amount <= 0) return 0;
  return Math.ceil(amount * POINTS_DEDUCTION_RATE);
}

export function calculateCashbackPoints(
  totalAmount: number,
  pointsUsed: number
): number {
  const pointsDeductionAmount = calculatePointsDeduction(pointsUsed);
  const cashPayableAmount = Math.max(0, totalAmount - pointsDeductionAmount);
  return calculateEarnedPoints(cashPayableAmount);
}

export function validatePointsUsage(
  pointsAvailable: number,
  pointsToUse: number,
  totalAmount: number
): { valid: boolean; error?: string } {
  if (pointsToUse < 0) {
    return { valid: false, error: 'Points cannot be negative' };
  }
  
  if (pointsToUse > pointsAvailable) {
    return { valid: false, error: 'Insufficient points balance' };
  }
  
  const deductionAmount = calculatePointsDeduction(pointsToUse);
  if (deductionAmount > totalAmount) {
    return { valid: false, error: 'Points deduction cannot exceed total amount' };
  }
  
  return { valid: true };
}
