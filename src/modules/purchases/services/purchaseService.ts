
import { createClient } from "@/src/shared/supabase/client";
import type {
  Purchase,
  PurchaseCustomer,
  PurchaseFilters,
  PurchasesData,
} from "../types/purchase.types";

const PURCHASE_SELECT = `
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
  updated_at,
  customers!inner(
    full_name,
    document_number,
    store_id
  )
`;

const DEFAULT_FILTERS: PurchaseFilters = {
  search: "",
  modality: "all",
  status: "all",
};

interface PurchaseRecord extends Purchase {
  customers: PurchaseCustomer & {
    store_id: string;
  };
}

export async function getPurchasesData(
  storeId: string,
  filters: PurchaseFilters = DEFAULT_FILTERS
): Promise<PurchasesData> {
  const supabase = createClient();

  const { data: allRecords, error: allError } = await supabase
    .from("purchases")
    .select(PURCHASE_SELECT)
    .eq("customers.store_id", storeId);

  if (allError) throw allError;

  const allPurchases = (allRecords ?? []) as unknown as PurchaseRecord[];

  let query = supabase
    .from("purchases")
    .select(PURCHASE_SELECT)
    .eq("customers.store_id", storeId)
    .order("purchase_date", { ascending: false });

  if (filters.modality !== "all") {
    query = query.eq("modality", filters.modality);
  }

  if (filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.search.trim()) {
    const search = filters.search.trim();

    query = query.or(
      `full_name.ilike.%${search}%,document_number.ilike.%${search}%`,
      { foreignTable: "customers" }
    );
  }

  const { data, error } = await query;

  if (error) throw error;

  const records = (data ?? []) as unknown as PurchaseRecord[];

  const purchases: Purchase[] = records.map((record) => ({
    id: record.id,
    customer_id: record.customer_id,
    purchase_date: record.purchase_date,
    modality: record.modality,
    financing_months: record.financing_months,
    total: Number(record.total),
    expected_payment_date: record.expected_payment_date,
    status: record.status,
    credit_modality: record.credit_modality,
    created_at: record.created_at,
    updated_at: record.updated_at,
    customer: {
      full_name: record.customers.full_name,
      document_number: record.customers.document_number,
    },
  }));

  return {
    purchases,
    totalPurchases: allPurchases.length,
    cashPurchases: allPurchases.filter(
      (purchase) => purchase.modality === "cash"
    ).length,
    creditPurchases: allPurchases.filter(
      (purchase) => purchase.modality === "credit"
    ).length,
  };
}
