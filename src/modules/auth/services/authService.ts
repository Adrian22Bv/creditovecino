
import { createClient } from "@/src/shared/supabase/client";

export interface UserProfile {
  id: string;
  full_name: string;
  role: "general_admin" | "store_admin" | "customer";
  is_active: boolean;
  must_change_password: boolean;
}

export async function signIn(
  email: string,
  password: string
) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error("INVALID_CREDENTIALS");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active, must_change_password")
    .eq("id", data.user.id)
    .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    throw new Error("PROFILE_NOT_FOUND");
  }

  if (!profile.is_active) {
    await supabase.auth.signOut();
    throw new Error("ACCOUNT_INACTIVE");
  }

  return profile as UserProfile;
}

export async function signOut() {
  const supabase = createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw error;
  }
}
