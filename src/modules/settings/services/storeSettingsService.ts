
import { createClient } from "@/src/shared/supabase/client";

export interface StoreSettings {
  id: string;
  name: string;
  ruc: string;
  type: string;
  phone: string | null;
  address: string | null;
}

export type UpdateStoreSettings = Pick<
  StoreSettings,
  "name" | "ruc" | "type" | "phone" | "address"
>;

export async function getStoreSettings(): Promise<StoreSettings> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("stores")
    .select("id, name, ruc, type, phone, address")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "STORE_SETTINGS_NOT_FOUND");
  }

  return data;
}

export async function updateStoreSettings(
  storeId: string,
  settings: UpdateStoreSettings
): Promise<void> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("stores")
    .update({
      name: settings.name.trim(),
      ruc: settings.ruc.trim(),
      type: settings.type.trim(),
      phone: settings.phone?.trim() || null,
      address: settings.address?.trim() || null,
    })
    .eq("id", storeId)
    .select("id, name, ruc, type, phone, address")
    .maybeSingle();

  if (error) {
    console.error("[STORE SETTINGS] Error de Supabase:", error);
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error(
      "La actualización no modificó ninguna tienda. Verifica los permisos RLS y el ID de la tienda."
    );
  }

  console.log("[STORE SETTINGS] Tienda actualizada:", data);
}
