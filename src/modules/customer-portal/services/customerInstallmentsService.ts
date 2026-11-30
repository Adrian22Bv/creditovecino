
import { createClient } from "@/src/shared/supabase/client";

export interface CustomerPendingInstallment {
  detail_id: string;
  purchase_id: string;
  payment_list_id: string;
  installment_id: string | null;
  installment_number: number | null;
  capital: number;
  interest: number;
  base_amount: number;
  due_date: string;
  is_end_of_month: boolean;
}

export async function getCustomerPendingInstallments(
  customerId: string,
  purchaseId: string
): Promise<CustomerPendingInstallment[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("payment_list_details")
    .select(`
      id,
      purchase_id,
      payment_list_id,
      installment_id,
      capital,
      interest,
      payment_allocations(id),
      installments(
        installment_number,
        due_date
      ),
      payment_lists!inner(
        customer_id,
        is_active
      ),
      purchases!inner(
        customer_id,
        modality,
        expected_payment_date
      )
    `)
    .eq("purchase_id", purchaseId)
    .eq("purchases.customer_id", customerId)
    .eq("purchases.modality", "credit")
    .eq("payment_lists.customer_id", customerId)
    .eq("payment_lists.is_active", true);

  if (error) throw error;

  return (data ?? [])
    .filter((detail) => {
      const allocations = detail.payment_allocations as
        | { id: string }[]
        | null;

      return !allocations || allocations.length === 0;
    })
    .map((detail) => {
      const installment = detail.installments as unknown as {
        installment_number: number;
        due_date: string;
      } | null;

      const purchase = detail.purchases as unknown as {
        expected_payment_date: string | null;
      };

      const capital = Number(detail.capital || 0);
      const interest = Number(detail.interest || 0);

      return {
        detail_id: detail.id,
        purchase_id: detail.purchase_id,
        payment_list_id: detail.payment_list_id,
        installment_id: detail.installment_id,
        installment_number:
          installment?.installment_number ?? null,
        capital,
        interest,
        base_amount: Number((capital + interest).toFixed(2)),
        due_date:
          installment?.due_date ??
          purchase.expected_payment_date ??
          "",
        is_end_of_month: detail.installment_id === null,
      };
    })
    .sort((a, b) => a.due_date.localeCompare(b.due_date));
}
