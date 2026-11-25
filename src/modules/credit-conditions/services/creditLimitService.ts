
import { createClient } from "@/src/shared/supabase/server";
import { calculateOutstandingDebt } from "./outstandingDebtService";

export interface CreditLimitInput {
  creditLimit: number;
  outstandingDebt: number;
  purchaseAmount: number;
}

export interface CreditLimitResult {
  availableCredit: number;
  isApproved: boolean;
  remainingCredit: number;
}

interface PurchaseRecord {
  id: string;
  total: number;
}

export function validateCreditLimit(
  input: CreditLimitInput
): CreditLimitResult {
  const { creditLimit, outstandingDebt, purchaseAmount } = input;

  if (
    !Number.isFinite(creditLimit) ||
    !Number.isFinite(outstandingDebt) ||
    !Number.isFinite(purchaseAmount) ||
    creditLimit < 0 ||
    outstandingDebt < 0 ||
    purchaseAmount <= 0
  ) {
    throw new Error("Los importes del crédito no son válidos.");
  }

  const availableCredit = Math.max(
    0,
    Math.round((creditLimit - outstandingDebt) * 100) / 100
  );

  const isApproved = purchaseAmount <= availableCredit;

  return {
    availableCredit,
    isApproved,
    remainingCredit: isApproved
      ? Math.round((availableCredit - purchaseAmount) * 100) / 100
      : availableCredit,
  };
}

export async function getOutstandingCreditDebt(
  customerId: string
): Promise<number> {
  if (!customerId.trim()) {
    throw new Error("El cliente no es válido.");
  }

  const supabase = await createClient();

  const { data: purchasesData, error: purchasesError } = await supabase
    .from("purchases")
    .select("id, total")
    .eq("customer_id", customerId)
    .eq("modality", "credit");

  if (purchasesError) {
    console.error("ERROR AL CONSULTAR COMPRAS:", purchasesError);
    throw purchasesError;
  }

  console.log("CUSTOMER ID:", customerId);
  console.log("PURCHASES DATA:", purchasesData);

  const purchases: PurchaseRecord[] = (purchasesData ?? []).map(
    (purchase) => ({
      id: purchase.id,
      total: Number(purchase.total),
    })
  );

  if (purchases.length === 0) {
    console.log("No se encontraron compras a crédito.");
    return 0;
  }

  const purchaseIds = purchases.map((purchase) => purchase.id);

  const { data: detailsData, error: detailsError } = await supabase
    .from("payment_list_details")
    .select("purchase_id, payment_allocations(capital_amount)")
    .in("purchase_id", purchaseIds);

  if (detailsError) {
    console.error("ERROR AL CONSULTAR PAGOS:", detailsError);
    throw detailsError;
  }

  console.log("DETALLES DE PAGO:", detailsData);

  const paidCapitalByPurchase = new Map<string, number>();

  for (const detail of detailsData ?? []) {
    const allocations = detail.payment_allocations ?? [];

    const paidCapital = allocations.reduce(
      (total, allocation) =>
        total + Number(allocation.capital_amount || 0),
      0
    );

    const currentPaid =
      paidCapitalByPurchase.get(detail.purchase_id) ?? 0;

    paidCapitalByPurchase.set(
      detail.purchase_id,
      currentPaid + paidCapital
    );
  }

  const outstandingDebt = calculateOutstandingDebt(
    purchases.map((purchase) => ({
      purchaseTotal: purchase.total,
      paidCapital: paidCapitalByPurchase.get(purchase.id) ?? 0,
    }))
  );

  console.log("CAPITAL PAGADO:", paidCapitalByPurchase);
  console.log("DEUDA PENDIENTE:", outstandingDebt);

  return outstandingDebt;
}
