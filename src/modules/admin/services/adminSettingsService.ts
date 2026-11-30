import { createClient } from "@/src/shared/supabase/client";

export interface AdminProfile {
  id: string;
  full_name: string;
  role: "general_admin" | "store_admin" | "customer";
  is_active: boolean;
  email: string;
}

export async function getAdminProfile(): Promise<AdminProfile> {
  const supabase = createClient();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("No se pudo obtener la sesión del administrador.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, full_name, role, is_active")
    .eq("id", authData.user.id)
    .single();

  if (profileError || !profile) {
    throw new Error(
      profileError?.message ?? "No se encontró el perfil."
    );
  }

  if (profile.role !== "general_admin") {
    throw new Error("No tienes permisos de Administrador General.");
  }

  return {
    ...profile,
    email: authData.user.email ?? "",
  };
}

export async function updateAdminProfile(
  fullName: string
): Promise<void> {
  const supabase = createClient();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("No se pudo verificar la sesión.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (profileError) throw profileError;

  if (profile.role !== "general_admin") {
    throw new Error("No tienes permisos para modificar este perfil.");
  }

  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName.trim() })
    .eq("id", authData.user.id);

  if (error) throw error;
}

export async function updateAdminPassword(
  password: string
): Promise<void> {
  const supabase = createClient();

  const { data: authData, error: authError } =
    await supabase.auth.getUser();

  if (authError || !authData.user) {
    throw new Error("No se pudo verificar la sesión.");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();

  if (profileError) throw profileError;

  if (profile.role !== "general_admin") {
    throw new Error("No tienes permisos para cambiar esta contraseña.");
  }

  const { error } = await supabase.auth.updateUser({ password });

  if (error) throw error;
}
