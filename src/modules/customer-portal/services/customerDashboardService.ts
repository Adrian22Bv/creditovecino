
import { createClient } from "@/src/shared/supabase/client";

import type {
  CustomerDashboardData,
  CustomerRecentPurchase,
} from "../types/customerDashboard.types";

const money = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export async function getCustomerDashboardData(
  customerId: string
): Promise<CustomerDashboardData> {
  if (!customerId) {
    throw new Error("CUSTOMER_ID_REQUIRED");
  }

  const supabase = createClient();

  // Obtener exclusivamente las compras del cliente
  const { data: purchasesData, error: purchasesError } =
    await supabase
      .from("purchases")
      .select(`
        id,
        purchase_date,
        modality,
        total,
        status,
        expected_payment_date
      `)
      .eq("customer_id", customerId)
      .order("purchase_date", { ascending: false });

  if (purchasesError) throw purchasesError;

  const purchases = purchasesData ?? [];

  if (purchases.length === 0) {
    return {
      stats: {
        totalPurchases: 0,
        cashPurchases: 0,
        creditPurchases: 0,
        totalFinanced: 0,
        totalPaid: 0,
        totalOutstanding: 0,
        overduePurchases: 0,
      },
      recentPurchases: [],
    };
  }

  const purchaseIds = purchases.map((purchase) => purchase.id);

  // Obtener cuotas de las compras
  const { data: installmentsData, error: installmentsError } =
    await supabase
      .from("installments")
      .select(`
        id,
        purchase_id,
        amortization,
        due_date
      `)
      .in("purchase_id", purchaseIds);

  if (installmentsError) throw installmentsError;

  // Obtener capital pagado mediante las asignaciones de pagos
  const { data: detailsData, error: detailsError } =
    await supabase
      .from("payment_list_details")
      .select(`
        purchase_id,
        installment_id,
        payment_allocations (
          capital_amount
        )
      `)
      .in("purchase_id", purchaseIds);

  if (detailsError) throw detailsError;

  const installments = installmentsData ?? [];
  const details = detailsData ?? [];

  const paidByPurchase = new Map<string, number>();
  const paidByInstallment = new Map<string, number>();

  for (const detail of details) {
    const allocations = detail.payment_allocations ?? [];

    const paidCapital = allocations.reduce(
      (sum, allocation) =>
        sum + Number(allocation.capital_amount ?? 0),
      0
    );

    paidByPurchase.set(
      detail.purchase_id,
      money(
        (paidByPurchase.get(detail.purchase_id) ?? 0) +
          paidCapital
      )
    );

    if (detail.installment_id) {
      paidByInstallment.set(
        detail.installment_id,
        money(
          (paidByInstallment.get(detail.installment_id) ?? 0) +
            paidCapital
        )
      );
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  let totalFinanced = 0;
  let totalPaid = 0;
  let totalOutstanding = 0;
  let overduePurchases = 0;

  for (const purchase of purchases) {
    if (purchase.modality !== "credit") continue;

    const total = Number(purchase.total ?? 0);

    const paidCapital = Math.min(
      total,
      paidByPurchase.get(purchase.id) ?? 0
    );

    const outstanding = money(
      Math.max(0, total - paidCapital)
    );

    totalFinanced += total;
    totalPaid += paidCapital;
    totalOutstanding += outstanding;

    const purchaseInstallments = installments.filter(
      (item) => item.purchase_id === purchase.id
    );

    const hasOverdueInstallment = purchaseInstallments.some(
      (item) =>
        item.due_date < today &&
        (paidByInstallment.get(item.id) ?? 0) <
          Number(item.amortization)
    );

    const hasOverduePayment =
      !purchaseInstallments.length &&
      purchase.expected_payment_date !== null &&
      purchase.expected_payment_date < today &&
      outstanding > 0;

    if (outstanding > 0 && (
      hasOverdueInstallment || hasOverduePayment
    )) {
      overduePurchases++;
    }
  }

  const recentPurchases: CustomerRecentPurchase[] =
    purchases.slice(0, 5).map((purchase) => ({
      id: purchase.id,
      purchase_date: purchase.purchase_date,
      modality: purchase.modality,
      total: Number(purchase.total),
      status: purchase.status,
      expected_payment_date: purchase.expected_payment_date,
    }));

  return {
    stats: {
      totalPurchases: purchases.length,
      cashPurchases: purchases.filter(
        (purchase) => purchase.modality === "cash"
      ).length,
      creditPurchases: purchases.filter(
        (purchase) => purchase.modality === "credit"
      ).length,
      totalFinanced: money(totalFinanced),
      totalPaid: money(totalPaid),
      totalOutstanding: money(totalOutstanding),
      overduePurchases,
    },
    recentPurchases,
  };
}
