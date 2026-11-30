import { createClient } from "@/src/shared/supabase/client";

export interface CurrentUserStore {
  id: string;
  name: string;
  owner_user_id: string;
}

export async function getCurrentUserStore(): Promise<CurrentUserStore> {
  const supabase = createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("USER_NOT_AUTHENTICATED");
  }

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("id, name, owner_user_id")
    .eq("store_admin_user_id", user.id)
    .single();

  if (storeError || !store) {
    console.error("Error finding assigned store:", storeError);
    throw new Error("STORE_NOT_FOUND");
  }

  return store as CurrentUserStore;
}
