import { createClient } from "@/src/shared/supabase/client";
import type { StoreListItem, StoresData } from "../types/store.types";

interface StoreRecord {
  id: string;
  owner_user_id: string;
  store_admin_user_id: string | null;
  name: string;
  type: string;
  ruc: string;
  is_active: boolean;
  created_at: string;
}

interface ProfileRecord {
  id: string;
  full_name: string;
}

interface CustomerRecord {
  store_id: string;
}

export async function getStoresData(): Promise<StoresData> {
  const supabase = createClient();

  const { data: storeRecords, error: storesError } = await supabase
    .from("stores")
    .select(
      "id, owner_user_id, store_admin_user_id, name, type, ruc, is_active, created_at"
    )
    .order("created_at", { ascending: false });

  if (storesError) throw storesError;

  const stores = (storeRecords ?? []) as StoreRecord[];

  const storeAdminIds = [
    ...new Set(
      stores
        .map((store) => store.store_admin_user_id)
        .filter((id): id is string => id !== null)
    ),
  ];

  const storeIds = stores.map((store) => store.id);

  const [profilesResult, customersResult] = await Promise.all([
    storeAdminIds.length
      ? supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", storeAdminIds)
      : Promise.resolve({ data: [], error: null }),

    storeIds.length
      ? supabase
          .from("customers")
          .select("store_id")
          .in("store_id", storeIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (profilesResult.error) throw profilesResult.error;
  if (customersResult.error) throw customersResult.error;

  const profiles = (profilesResult.data ?? []) as ProfileRecord[];
  const customers = (customersResult.data ?? []) as CustomerRecord[];

  const profileMap = new Map(
    profiles.map((profile) => [profile.id, profile.full_name])
  );

  const customerCounts = new Map<string, number>();

  customers.forEach((customer) => {
    customerCounts.set(
      customer.store_id,
      (customerCounts.get(customer.store_id) ?? 0) + 1
    );
  });

  const storeList: StoreListItem[] = stores.map((store) => ({
    id: store.id,
    ownerUserId: store.owner_user_id,
    name: store.name,
    type: store.type,
    ruc: store.ruc,
    isActive: store.is_active,
    administratorName: store.store_admin_user_id
      ? profileMap.get(store.store_admin_user_id) ?? "Sin responsable"
      : "Sin asignar",
    customerCount: customerCounts.get(store.id) ?? 0,
    createdAt: store.created_at,
  }));

  return {
    stores: storeList,
    stats: {
      activeStores: stores.filter((store) => store.is_active).length,
      inactiveStores: stores.filter((store) => !store.is_active).length,
      totalCustomers: customers.length,
    },
  };
}

export async function updateStoreStatus(
  storeId: string,
  isActive: boolean
): Promise<void> {
  const response = await fetch(`/api/admin/stores/${storeId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isActive }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || "No se pudo actualizar el estado de la tienda."
    );
  }
}
