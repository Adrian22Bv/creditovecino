
import { createClient } from "@/src/shared/supabase/client";

export type CustomerPaymentMethod =
  | "cash"
  | "yape"
  | "plin"
  | "transfer"
  | "card";

export interface CustomerInstallmentPaymentPreview {
  detail_id: string;
  due_date: string;
  base_amount: number;
  overdue_days: number;
  late_fee: number;
  total_amount: number;
}

export interface CustomerInstallmentPaymentResult {
  payment_id: string;
  base_amount: number;
  late_fee: number;
  total_amount: number;
  overdue_days: number;
  purchase_paid: boolean;
}

export async function previewCustomerInstallmentPayment(
  detailId: string
): Promise<CustomerInstallmentPaymentPreview> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "preview_customer_installment_payment",
    {
      p_detail_id: detailId,
    }
  );

  if (error) throw error;

  return {
    detail_id: data.detail_id,
    due_date: data.due_date,
    base_amount: Number(data.base_amount),
    overdue_days: Number(data.overdue_days),
    late_fee: Number(data.late_fee),
    total_amount: Number(data.total_amount),
  };
}

export async function registerCustomerInstallmentPayment(params: {
  purchaseId: string;
  installmentId: string | null;
  paymentMethod: CustomerPaymentMethod;
  reference?: string | null;
}): Promise<CustomerInstallmentPaymentResult> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc(
    "register_customer_purchase_payment",
    {
      p_purchase_id: params.purchaseId,
      p_installment_id: params.installmentId,
      p_payment_method: params.paymentMethod,
      p_reference: params.reference?.trim() || null,
    }
  );

  if (error) throw error;

  return {
    payment_id: data.payment_id,
    base_amount: Number(data.base_amount),
    late_fee: Number(data.late_fee),
    total_amount: Number(data.total_amount),
    overdue_days: Number(data.overdue_days),
    purchase_paid: Boolean(data.purchase_paid),
  };
}
