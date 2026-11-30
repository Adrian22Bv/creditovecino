import { createClient } from "@/src/shared/supabase/client";
import type {
  Customer,
  CustomerFilters,
  CustomerStats,
} from "@/src/modules/customers/types/customer.types";

const CUSTOMER_SELECT = `
  id,
  store_id,
  user_id,
  full_name,
  document_type,
  document_number,
  phone,
  email,
  address,
  credit_limit,
  currency,
  rate_type,
  rate_value,
  capitalization_days,
  grace_days,
  grace_type,
  daily_late_rate,
  max_financing_months,
  cutoff_day,
  days_after_cutoff,
  payment_day_of_month,
  created_at,
  updated_at
`;

export interface AdminCustomer extends Customer {
  store_name: string;
}

export interface AdminCustomersData {
  customers: AdminCustomer[];
  stores: { id: string; name: string }[];
  stats: CustomerStats;
}

export async function getAdminCustomersData(
  storeId: string,
  filters: CustomerFilters
): Promise<AdminCustomersData> {
  const supabase = createClient();

  const [customersResult, storesResult] = await Promise.all([
    supabase
      .from("customers")
      .select(CUSTOMER_SELECT)
      .order("created_at", { ascending: false }),

    supabase
      .from("stores")
      .select("id, name")
      .order("name", { ascending: true }),
  ]);

  if (customersResult.error) throw customersResult.error;
  if (storesResult.error) throw storesResult.error;

  const allCustomers = (customersResult.data ?? []) as unknown as Customer[];
  const stores = storesResult.data ?? [];

  const storeMap = new Map(
    stores.map((store) => [store.id, store.name])
  );

  let filtered = allCustomers;

  if (storeId !== "all") {
    filtered = filtered.filter(
      (customer) => customer.store_id === storeId
    );
  }

  if (filters.search.trim()) {
    const search = filters.search.trim().toLowerCase();

    filtered = filtered.filter(
      (customer) =>
        customer.full_name.toLowerCase().includes(search) ||
        customer.document_number.toLowerCase().includes(search)
    );
  }

  if (filters.documentType !== "all") {
    filtered = filtered.filter(
      (customer) => customer.document_type === filters.documentType
    );
  }

  const customers: AdminCustomer[] = filtered.map((customer) => ({
    ...customer,
    store_name: storeMap.get(customer.store_id) ?? "Tienda desconocida",
  }));

  const stats: CustomerStats = {
    totalCustomers: filtered.length,
    totalCreditLimit: filtered.reduce(
      (total, customer) => total + Number(customer.credit_limit || 0),
      0
    ),
  };

  return { customers, stores, stats };
}