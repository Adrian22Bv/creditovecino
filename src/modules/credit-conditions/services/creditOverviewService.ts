
import { createClient } from "@/src/shared/supabase/client";

export interface CreditOverview {
  id: string;
  customerId: string;
  customerName: string;
  documentNumber: string;
  purchaseDate: string;
  modality: string | null;
  financingMonths: number | null;
  total: number;
  paidCapital: number;
  outstandingCapital: number;
  expectedPaymentDate: string | null;
  installmentCount: number;
  paidInstallments: number;
  overdueInstallments: number;
  status: "paid" | "overdue" | "active";
}

export interface CreditOverviewData {
  credits: CreditOverview[];
  totalCredits: number;
  totalFinanced: number;
  totalPaid: number;
  totalOutstanding: number;
}

const money = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export async function getCreditOverview(
  storeId: string
): Promise<CreditOverviewData> {
  if (!storeId) {
    throw new Error("STORE_ID_REQUIRED");
  }

  const supabase = createClient();

  const { data: purchasesData, error: purchasesError } = await supabase
    .from("purchases")
    .select(`
      id,
      customer_id,
      purchase_date,
      financing_months,
      total,
      expected_payment_date,
      status,
      credit_modality,
      customers!inner (
        full_name,
        document_number,
        store_id
      )
    `)
    .eq("modality", "credit")
    .eq("customers.store_id", storeId)
    .order("purchase_date", { ascending: false });

  if (purchasesError) throw purchasesError;

  const purchases = (purchasesData ?? []) as any[];

  if (purchases.length === 0) {
    return {
      credits: [],
      totalCredits: 0,
      totalFinanced: 0,
      totalPaid: 0,
      totalOutstanding: 0,
    };
  }

  const purchaseIds = purchases.map((purchase) => purchase.id);

  const { data: installmentsData, error: installmentsError } =
    await supabase
      .from("installments")
      .select(`
        id,
        purchase_id,
        installment_number,
        amortization,
        due_date
      `)
      .in("purchase_id", purchaseIds)
      .order("installment_number", { ascending: true });

  if (installmentsError) throw installmentsError;

  const { data: detailsData, error: detailsError } = await supabase
    .from("payment_list_details")
    .select(`
      id,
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

  const paidCapitalByPurchase = new Map<string, number>();
  const paidCapitalByInstallment = new Map<string, number>();

  for (const detail of details) {
    const allocations = detail.payment_allocations ?? [];

    const capital = allocations.reduce(
      (sum: number, allocation: { capital_amount: number }) =>
        sum + Number(allocation.capital_amount ?? 0),
      0
    );

    paidCapitalByPurchase.set(
      detail.purchase_id,
      money(
        (paidCapitalByPurchase.get(detail.purchase_id) ?? 0) + capital
      )
    );

    if (detail.installment_id) {
      paidCapitalByInstallment.set(
        detail.installment_id,
        money(
          (paidCapitalByInstallment.get(detail.installment_id) ?? 0) +
            capital
        )
      );
    }
  }

  const today = new Date().toISOString().slice(0, 10);

  const credits: CreditOverview[] = purchases.map((purchase) => {
    const customer = Array.isArray(purchase.customers)
      ? purchase.customers[0]
      : purchase.customers;

    const total = Number(purchase.total ?? 0);
    const paidCapital = Math.min(
      total,
      paidCapitalByPurchase.get(purchase.id) ?? 0
    );

    const outstandingCapital = money(
      Math.max(0, total - paidCapital)
    );

    const purchaseInstallments = installments.filter(
      (item) => item.purchase_id === purchase.id
    );

    const paidInstallments = purchaseInstallments.filter(
      (item) =>
        (paidCapitalByInstallment.get(item.id) ?? 0) >=
        Number(item.amortization)
    ).length;

    const overdueInstallments = purchaseInstallments.filter(
      (item) =>
        item.due_date < today &&
        (paidCapitalByInstallment.get(item.id) ?? 0) <
          Number(item.amortization)
    ).length;

    let status: CreditOverview["status"] = "active";

    if (outstandingCapital <= 0) {
      status = "paid";
    } else if (
      overdueInstallments > 0 ||
      (!purchaseInstallments.length &&
        purchase.expected_payment_date &&
        purchase.expected_payment_date < today)
    ) {
      status = "overdue";
    }

    return {
      id: purchase.id,
      customerId: purchase.customer_id,
      customerName: customer?.full_name ?? "Cliente",
      documentNumber: customer?.document_number ?? "",
      purchaseDate: purchase.purchase_date,
      modality: purchase.credit_modality,
      financingMonths: purchase.financing_months,
      total: money(total),
      paidCapital,
      outstandingCapital,
      expectedPaymentDate: purchase.expected_payment_date,
      installmentCount: purchaseInstallments.length,
      paidInstallments,
      overdueInstallments,
      status,
    };
  });

  return {
    credits,
    totalCredits: credits.length,
    totalFinanced: money(
      credits.reduce((sum, credit) => sum + credit.total, 0)
    ),
    totalPaid: money(
      credits.reduce((sum, credit) => sum + credit.paidCapital, 0)
    ),
    totalOutstanding: money(
      credits.reduce(
        (sum, credit) => sum + credit.outstandingCapital,
        0
      )
    ),
  };
}
