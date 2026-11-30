
import { createClient } from "@/src/shared/supabase/client";

import type {
  Customer,
  CreateCustomerDTO,
  UpdateCustomerDTO,
  CustomerFilters,
  CustomersData,
} from "../types/customer.types";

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

const DEFAULT_FILTERS: CustomerFilters = {
  search: "",
  documentType: "all",
};

export async function getCustomersData(
  storeId: string,
  filters: CustomerFilters = DEFAULT_FILTERS
): Promise<CustomersData> {
  const supabase = createClient();

  const { data: allRecords, error: allError } = await supabase
    .from("customers")
    .select(CUSTOMER_SELECT)
    .eq("store_id", storeId);

  if (allError) throw allError;

  const allCustomers = (allRecords ?? []) as unknown as Customer[];

  let query = supabase
    .from("customers")
    .select(CUSTOMER_SELECT)
    .eq("store_id", storeId)
    .order("created_at", { ascending: false });

  if (filters.search.trim()) {
    const search = filters.search.trim();

    query = query.or(
      `full_name.ilike.%${search}%,document_number.ilike.%${search}%`
    );
  }

  if (filters.documentType !== "all") {
    query = query.eq("document_type", filters.documentType);
  }

  const { data: customerRecords, error: customersError } = await query;

  if (customersError) throw customersError;

  const customers = (customerRecords ?? []) as unknown as Customer[];

  return {
    customers,
    stats: {
      totalCustomers: allCustomers.length,
      totalCreditLimit: allCustomers.reduce(
        (total, customer) =>
          total + Number(customer.credit_limit || 0),
        0
      ),
    },
  };
}

export async function createCustomer(
  customer: CreateCustomerDTO
): Promise<Customer> {
  const response = await fetch("/api/admin/customers", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(customer),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "CUSTOMER_CREATE_FAILED"
    );
  }

  return result.customer as Customer;
}

export async function updateCustomer(
  customerId: string,
  updates: UpdateCustomerDTO
): Promise<Customer> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("customers")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", customerId)
    .select(CUSTOMER_SELECT)
    .single();

  if (error) throw error;

  return data as unknown as Customer;
}
