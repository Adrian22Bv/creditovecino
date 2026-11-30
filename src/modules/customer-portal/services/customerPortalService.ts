
import { createClient } from "@/src/shared/supabase/client";

export interface PortalCustomer {
  id: string;
  store_id: string;
  full_name: string;
  email: string | null;
  currency: "PEN" | "USD";
  credit_limit: number;
}

export async function getCurrentPortalCustomer(): Promise<PortalCustomer> {
  const supabase = createClient();

  // Obtener usuario autenticado
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
  console.error("Supabase authentication error:", {
    message: authError?.message,
    status: authError?.status,
    code: authError?.code,
  });

  throw new Error("UNAUTHENTICATED");
}

  // Validar perfil y rol
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("PROFILE_NOT_FOUND");
  }

  if (
    profile.role !== "customer" ||
    !profile.is_active
  ) {
    throw new Error("UNAUTHORIZED");
  }

  // Obtener exclusivamente el cliente vinculado al usuario
  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select(`
      id,
      store_id,
      full_name,
      email,
      currency,
      credit_limit
    `)
    .eq("user_id", user.id)
    .maybeSingle();

  if (customerError) {
    throw customerError;
  }

  if (!customer) {
    throw new Error("CUSTOMER_NOT_LINKED");
  }

  return {
    ...customer,
    credit_limit: Number(customer.credit_limit || 0),
  } as PortalCustomer;
}
