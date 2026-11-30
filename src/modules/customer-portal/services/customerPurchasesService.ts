
import { createClient } from "@/src/shared/supabase/client";
import type {
  Purchase,
  PurchaseModality,
  PurchaseStatus,
} from "@/src/modules/purchases/types/purchase.types";

export interface CustomerPurchaseFilters {
  modality: "all" | PurchaseModality;
  status: "all" | PurchaseStatus;
}

export async function getCustomerPurchases(
  customerId: string,
  filters: CustomerPurchaseFilters = {
    modality: "all",
    status: "all",
  }
): Promise<Purchase[]> {
  const supabase = createClient();

  let query = supabase
    .from("purchases")
    .select(`
      id,
      customer_id,
      purchase_date,
      modality,
      financing_months,
      total,
      expected_payment_date,
      status,
      credit_modality,
      created_at,
      updated_at
    `)
    .eq("customer_id", customerId)
    .order("purchase_date", { ascending: false });

  if (filters.modality !== "all") {
    query = query.eq("modality", filters.modality);
  }

  if (filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  const { data, error } = await query;

  if (error) throw error;

  return (data ?? []).map((purchase) => ({
    ...purchase,
    total: Number(purchase.total),
  })) as Purchase[];
}
