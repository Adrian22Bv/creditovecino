
import { createClient } from "@/src/shared/supabase/client";

export interface CustomerPayment {
  id: string;
  actual_payment_date: string;
  amount: number;
  payment_method: string;
  reference: string | null;
  overdue_days: number;
  late_fee: number;
  change_amount: number;
  allocations: {
    amount: number;
    capital_amount: number;
    interest_amount: number;
    late_fee_amount: number;
    purchase_id: string;
    installment_number: number | null;
  }[];
}

export interface CustomerPaymentsData {
  payments: CustomerPayment[];
  totalPaid: number;
  totalCapital: number;
  totalInterest: number;
  totalLateFees: number;
}

export async function getCustomerPayments(
  customerId: string
): Promise<CustomerPaymentsData> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("payments")
    .select(`
      id,
      actual_payment_date,
      amount,
      payment_method,
      reference,
      overdue_days,
      late_fee,
      change_amount,
      payment_lists!inner(
        customer_id,
        payment_list_details(
          purchase_id,
          installment_id,
          installments(
            installment_number
          ),
          payment_allocations(
            amount,
            capital_amount,
            interest_amount,
            late_fee_amount,
            payment_id
          )
        )
      )
    `)
    .eq("payment_lists.customer_id", customerId)
    .order("actual_payment_date", { ascending: false });

  if (error) throw error;

  const payments: CustomerPayment[] = (data ?? []).map((record) => {
    const paymentList = record.payment_lists as unknown as {
      customer_id: string;
      payment_list_details: {
        purchase_id: string;
        installment_id: string | null;
        installments: {
          installment_number: number;
        } | null;
        payment_allocations: {
          amount: number;
          capital_amount: number;
          interest_amount: number;
          late_fee_amount: number;
          payment_id: string;
        }[];
      }[];
    };

    const allocations = (paymentList.payment_list_details ?? []).flatMap(
      (detail) =>
        (detail.payment_allocations ?? [])
          .filter((allocation) => allocation.payment_id === record.id)
          .map((allocation) => ({
            amount: Number(allocation.amount || 0),
            capital_amount: Number(allocation.capital_amount || 0),
            interest_amount: Number(allocation.interest_amount || 0),
            late_fee_amount: Number(allocation.late_fee_amount || 0),
            purchase_id: detail.purchase_id,
            installment_number:
              detail.installments?.installment_number ?? null,
          }))
    );

    return {
      id: record.id,
      actual_payment_date: record.actual_payment_date,
      amount: Number(record.amount || 0),
      payment_method: record.payment_method,
      reference: record.reference,
      overdue_days: Number(record.overdue_days || 0),
      late_fee: Number(record.late_fee || 0),
      change_amount: Number(record.change_amount || 0),
      allocations,
    };
  });

  return {
    payments,
    totalPaid: payments.reduce((sum, p) => sum + p.amount, 0),
    totalCapital: payments.reduce(
      (sum, p) =>
        sum +
        p.allocations.reduce((allocationSum, a) => allocationSum + a.capital_amount, 0),
      0
    ),
    totalInterest: payments.reduce(
      (sum, p) =>
        sum +
        p.allocations.reduce((allocationSum, a) => allocationSum + a.interest_amount, 0),
      0
    ),
    totalLateFees: payments.reduce(
      (sum, p) =>
        sum +
        p.allocations.reduce((allocationSum, a) => allocationSum + a.late_fee_amount, 0),
      0
    ),
  };
}
