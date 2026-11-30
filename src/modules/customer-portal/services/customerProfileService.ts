
import { createClient } from "@/src/shared/supabase/client";

export interface CustomerProfile {
  id: string;
  full_name: string;
  document_type: string;
  document_number: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  credit_limit: number;
  currency: string;
  created_at: string;
  account_email: string | null;
}

export async function getCustomerProfile(): Promise<CustomerProfile> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("UNAUTHENTICATED");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("PROFILE_NOT_FOUND");
  }

  if (profile.role !== "customer" || !profile.is_active) {
    throw new Error("UNAUTHORIZED");
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select(`
      id,
      full_name,
      document_type,
      document_number,
      phone,
      email,
      address,
      credit_limit,
      currency,
      created_at
    `)
    .eq("user_id", user.id)
    .single();

  if (customerError) throw customerError;
  if (!customer) throw new Error("CUSTOMER_NOT_LINKED");

  return {
    ...customer,
    credit_limit: Number(customer.credit_limit || 0),
    account_email: user.email ?? null,
  };
}
