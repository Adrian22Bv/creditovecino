
import { createClient } from "@/src/shared/supabase/client";
import type {
  AccountStatementData,
  AccountStatementMovement,
} from "../types/accountStatement.types";

const roundMoney = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export async function getAccountStatement(
  customerId: string
): Promise<AccountStatementData> {
  const supabase = createClient();

  const { data: purchases, error: purchasesError } = await supabase
    .from("purchases")
    .select("id, purchase_date, total, modality, credit_modality")
    .eq("customer_id", customerId)
    .eq("modality", "credit")
    .order("purchase_date", { ascending: true });

  if (purchasesError) throw purchasesError;

  const purchaseRecords = purchases ?? [];
  const purchaseIds = purchaseRecords.map((item) => item.id);

  if (purchaseIds.length === 0) {
    return {
      movements: [],
      summary: {
        totalPurchases: 0,
        totalPayments: 0,
        totalInterest: 0,
        totalLateFees: 0,
        outstandingBalance: 0,
      },
    };
  }

  const { data: paymentLists, error: listsError } = await supabase
    .from("payment_lists")
    .select("id, payment_date")
    .eq("customer_id", customerId);

  if (listsError) throw listsError;

  const listRecords = paymentLists ?? [];
  const listIds = listRecords.map((item) => item.id);

  const { data: details, error: detailsError } = await supabase
    .from("payment_list_details")
    .select("id, payment_list_id, purchase_id, interest, capital")
    .in("purchase_id", purchaseIds);

  if (detailsError) throw detailsError;

  const detailRecords = details ?? [];
  const detailIds = detailRecords.map((item) => item.id);

  let payments: any[] = [];
  let allocations: any[] = [];

  if (listIds.length > 0) {
    const { data, error } = await supabase
      .from("payments")
      .select(
        "id, payment_list_id, actual_payment_date, late_fee, amount, payment_method, reference"
      )
      .in("payment_list_id", listIds);

    if (error) throw error;
    payments = data ?? [];
  }

  if (detailIds.length > 0) {
    const { data, error } = await supabase
      .from("payment_allocations")
      .select(
        "id, payment_id, payment_list_detail_id, amount, capital_amount, interest_amount, late_fee_amount"
      )
      .in("payment_list_detail_id", detailIds);

    if (error) throw error;
    allocations = data ?? [];
  }

  const movements: AccountStatementMovement[] = [];

  for (const purchase of purchaseRecords) {
    movements.push({
      id: `purchase-${purchase.id}`,
      date: purchase.purchase_date,
      type: "purchase",
      description: "Compra al crédito",
      reference: purchase.id,
      purchaseId: purchase.id,
      debit: Number(purchase.total ?? 0),
      credit: 0,
      balance: 0,
    });
  }

  const listDateById = new Map(
    listRecords.map((item) => [item.id, item.payment_date])
  );

  const purchaseByDetailId = new Map(
    detailRecords.map((item) => [item.id, item.purchase_id])
  );

  for (const detail of detailRecords) {
    const interest = Number(detail.interest ?? 0);

    if (interest <= 0) continue;

    const date = listDateById.get(detail.payment_list_id);
    if (!date) continue;

    movements.push({
      id: `interest-${detail.id}`,
      date,
      type: "interest",
      description: "Interés del periodo",
      purchaseId: detail.purchase_id,
      debit: interest,
      credit: 0,
      balance: 0,
    });
  }

  const paymentById = new Map(
    payments.map((payment) => [payment.id, payment])
  );

  for (const payment of payments) {
    const paymentAllocations = allocations.filter(
      (allocation) => allocation.payment_id === payment.id
    );

    const relatedPurchaseIds = [
      ...new Set(
        paymentAllocations
          .map((allocation) =>
            purchaseByDetailId.get(allocation.payment_list_detail_id)
          )
          .filter(Boolean)
      ),
    ];

    movements.push({
      id: `payment-${payment.id}`,
      date: payment.actual_payment_date,
      type: "payment",
      description: "Pago recibido",
      reference: payment.reference ?? payment.payment_method ?? payment.id,
      paymentId: payment.id,
      purchaseId: relatedPurchaseIds[0] ?? null,
      debit: 0,
      credit: Number(payment.amount ?? 0),
      balance: 0,
    });

    const lateFee = Number(payment.late_fee ?? 0);

    if (lateFee > 0) {
      movements.push({
        id: `late-fee-${payment.id}`,
        date: payment.actual_payment_date,
        type: "late_fee",
        description: "Cargo por mora",
        paymentId: payment.id,
        debit: lateFee,
        credit: 0,
        balance: 0,
      });
    }
  }

  movements.sort((a, b) => {
    const dateDifference =
      new Date(a.date).getTime() - new Date(b.date).getTime();

    if (dateDifference !== 0) return dateDifference;

    return a.type === "purchase" ? -1 : 1;
  });

  let balance = 0;
  let totalPurchases = 0;
  let totalPayments = 0;
  let totalInterest = 0;
  let totalLateFees = 0;

  const movementsWithBalance = movements.map((movement) => {
    totalPurchases += movement.type === "purchase" ? movement.debit : 0;
    totalPayments += movement.type === "payment" ? movement.credit : 0;
    totalInterest += movement.type === "interest" ? movement.debit : 0;
    totalLateFees += movement.type === "late_fee" ? movement.debit : 0;

    balance = roundMoney(
      balance + movement.debit - movement.credit
    );

    return {
      ...movement,
      balance,
    };
  });

  return {
    movements: movementsWithBalance,
    summary: {
      totalPurchases: roundMoney(totalPurchases),
      totalPayments: roundMoney(totalPayments),
      totalInterest: roundMoney(totalInterest),
      totalLateFees: roundMoney(totalLateFees),
      outstandingBalance: balance,
    },
  };
}
