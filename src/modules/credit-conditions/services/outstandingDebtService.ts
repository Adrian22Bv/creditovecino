
export interface PurchaseDebt {
  purchaseTotal: number;
  paidCapital: number;
}

export function calculateOutstandingDebt(
  purchases: PurchaseDebt[]
): number {
  const outstandingDebt = purchases.reduce((total, purchase) => {
    const { purchaseTotal, paidCapital } = purchase;

    if (
      !Number.isFinite(purchaseTotal) ||
      !Number.isFinite(paidCapital) ||
      purchaseTotal < 0 ||
      paidCapital < 0
    ) {
      throw new Error("Los importes de la deuda no son válidos.");
    }

    return total + Math.max(0, purchaseTotal - paidCapital);
  }, 0);

  return Math.round((outstandingDebt + Number.EPSILON) * 100) / 100;
}
