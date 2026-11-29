import { createClient } from "@/src/shared/supabase/client";

export interface RegisterPaymentDTO {
  paymentListId: string;
  actualPaymentDate: string;
  paymentMethod: string;
  amountReceived: number;
  reference?: string | null;
}

export interface RegisterPaymentResult {
  success: boolean;
  payment_id: string;
  amount: number;
  late_fee: number;
  change_amount: number;
}

export async function registerPayment(
  payment: RegisterPaymentDTO
): Promise<RegisterPaymentResult> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("register_payment", {
    p_payment_list_id: payment.paymentListId,
    p_actual_payment_date: payment.actualPaymentDate,
    p_payment_method: payment.paymentMethod,
    p_amount_received: payment.amountReceived,
    p_reference: payment.reference?.trim() || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as RegisterPaymentResult;
}
export interface PaymentPreview {
  base_amount: number;
  late_fee: number;
  total_due: number;
}

export async function previewPayment(
  paymentListId: string,
  actualPaymentDate: string
): Promise<PaymentPreview> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("preview_payment", {
    p_payment_list_id: paymentListId,
    p_actual_payment_date: actualPaymentDate,
  });

  if (error) throw new Error(error.message);

  return data as PaymentPreview;
}