
import { createClient } from "@/src/shared/supabase/client";
import type { Product } from "@/src/modules/products";
import type {
  Purchase,
  PurchaseCustomer,
  PurchaseFilters,
  PurchasesData,
  CreatePurchaseDTO,
  PurchaseWithDetails,
  PurchaseInstallment,
  PurchaseDetail,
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

export async function createPurchase(
  purchase: CreatePurchaseDTO
): Promise<string> {
  const supabase = createClient();

  const { data, error } = await supabase.rpc("create_purchase", {
    p_purchase: purchase,
  });

  if (error) throw error;

  return data as string;
}

export async function getPurchaseById(
  purchaseId: string,
  storeId: string
): Promise<PurchaseWithDetails | null> {
  const supabase = createClient();

  const { data, error } = await supabase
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
      updated_at,
      customers!inner(
        full_name,
        document_number,
        phone,
        email,
        address,
        store_id
      ),
      purchase_details(
        id,
        purchase_id,
        product_id,
        quantity,
        unit_price,
        subtotal,
        products(*)
      ),
      installments(*)
    `)
    .eq("id", purchaseId)
    .eq("customers.store_id", storeId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const record = data as unknown as {
    id: string;
    customer_id: string;
    purchase_date: string;
    modality: Purchase["modality"];
    financing_months: number | null;
    total: number;
    expected_payment_date: string | null;
    status: Purchase["status"];
    credit_modality: Purchase["credit_modality"];
    created_at: string;
    updated_at: string;
    customers: {
      full_name: string;
      document_number: string;
      phone: string | null;
      email: string | null;
      address: string | null;
      store_id: string;
    };
    purchase_details: (PurchaseDetail & {
      products: Product;
    })[];
    installments: PurchaseInstallment[];
  };

  return {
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
      phone: record.customers.phone,
      email: record.customers.email,
      address: record.customers.address,
    },

    items: (record.purchase_details ?? []).map((detail) => ({
      id: detail.id,
      purchase_id: detail.purchase_id,
      product_id: detail.product_id,
      quantity: Number(detail.quantity),
      unit_price: Number(detail.unit_price),
      subtotal:
        detail.subtotal === null
          ? null
          : Number(detail.subtotal),
      product: detail.products,
    })),

    installments: (record.installments ?? []).map((installment) => ({
      ...installment,
      initial_balance: Number(installment.initial_balance),
      amortization: Number(installment.amortization),
      installment_amount: Number(installment.installment_amount),
      interest: Number(installment.interest),
      ending_balance: Number(installment.ending_balance),
    })),
  };
}
