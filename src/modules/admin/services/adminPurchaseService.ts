import { createClient } from "@/src/shared/supabase/client";
import type {
  PurchaseWithDetails,
  Purchase,
  PurchaseDetail,
  PurchaseInstallment,
  PurchaseFilters,
} from "@/src/modules/purchases/types/purchase.types";

import type { Product } from "@/src/modules/products";
export interface AdminPurchase extends Purchase {
  store_id: string;
  store_name: string;
}

export interface AdminPurchasesData {
  purchases: AdminPurchase[];
  stores: { id: string; name: string }[];
  totalPurchases: number;
  cashPurchases: number;
  creditPurchases: number;
}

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

export async function getAdminPurchasesData(
  filters: PurchaseFilters,
  storeId: string
): Promise<AdminPurchasesData> {
  const supabase = createClient();

  const [purchasesResult, storesResult] = await Promise.all([
    supabase
      .from("purchases")
      .select(PURCHASE_SELECT)
      .order("purchase_date", { ascending: false }),

    supabase
      .from("stores")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (purchasesResult.error) throw purchasesResult.error;
  if (storesResult.error) throw storesResult.error;

  const stores = storesResult.data ?? [];

  const storeMap = new Map(
    stores.map((store) => [store.id, store.name])
  );

  type PurchaseRecord = Purchase & {
    customers: {
      full_name: string;
      document_number: string;
      store_id: string;
    };
  };

  const records = (purchasesResult.data ?? []) as unknown as PurchaseRecord[];

  const allPurchases: AdminPurchase[] = records.map((record) => ({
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
    store_id: record.customers.store_id,
    store_name: storeMap.get(record.customers.store_id) ?? "Tienda desconocida",
  }));

  let filtered = allPurchases;

  if (storeId !== "all") {
    filtered = filtered.filter((purchase) => purchase.store_id === storeId);
  }

  if (filters.modality !== "all") {
    filtered = filtered.filter(
      (purchase) => purchase.modality === filters.modality
    );
  }

  if (filters.status !== "all") {
    filtered = filtered.filter(
      (purchase) => purchase.status === filters.status
    );
  }

  if (filters.search.trim()) {
    const search = filters.search.trim().toLowerCase();

    filtered = filtered.filter(
      (purchase) =>
        purchase.customer?.full_name.toLowerCase().includes(search) ||
        purchase.customer?.document_number.includes(search) ||
        purchase.id.toLowerCase().includes(search)
    );
  }

  return {
    purchases: filtered,
    stores,
    totalPurchases: filtered.length,
    cashPurchases: filtered.filter((p) => p.modality === "cash").length,
    creditPurchases: filtered.filter((p) => p.modality === "credit").length,
  };
}
export async function getAdminPurchaseById(
  purchaseId: string
): Promise<(PurchaseWithDetails & {
  store_id: string;
  store_name: string;
}) | null> {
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
        store_id,
        stores!inner(
          name
        )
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
      stores: {
        name: string;
      };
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

    store_id: record.customers.store_id,
    store_name: record.customers.stores.name,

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
