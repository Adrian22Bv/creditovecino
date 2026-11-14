
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { createAdminClient } from "@/src/shared/supabase/admin";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface StoreUpdateBody {
  name?: unknown;
  type?: unknown;
  ruc?: unknown;
  phone?: unknown;
  address?: unknown;
  fullName?: unknown;
}

function errorResponse(code: string, status: number) {
  return NextResponse.json({ error: code }, { status });
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

// Verificar autenticación y permisos del administrador.
async function getAuthorizedAdmin() {
  const cookieStore = await cookies();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Cookies may be read-only.
          }
        },
      },
    }
  );

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      error: errorResponse("UNAUTHORIZED", 401),
    };
  }

  const adminClient = createAdminClient();

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("id, role, is_active")
    .eq("id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    profile.role !== "general_admin" ||
    !profile.is_active
  ) {
    return {
      error: errorResponse("FORBIDDEN", 403),
    };
  }

  return { adminClient };
}

// GET: obtener información de la tienda.
export async function GET(
  _request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const auth = await getAuthorizedAdmin();

    if ("error" in auth) return auth.error;

    const { adminClient } = auth;

    const { data: store, error: storeError } = await adminClient
      .from("stores")
      .select(
        "id, owner_user_id, name, type, ruc, phone, address, is_active"
      )
      .eq("id", id)
      .single();

    if (storeError || !store) {
      return errorResponse("STORE_NOT_FOUND", 404);
    }

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("full_name")
      .eq("id", store.owner_user_id)
      .single();

    if (profileError || !profile) {
      return errorResponse("PROFILE_NOT_FOUND", 404);
    }

    return NextResponse.json({
      store: {
        id: store.id,
        name: store.name,
        type: store.type,
        ruc: store.ruc,
        phone: store.phone ?? "",
        address: store.address ?? "",
        isActive: store.is_active,
        fullName: profile.full_name ?? "",
      },
    });
  } catch (error) {
    console.error("Error getting store:", error);

    return errorResponse("LOAD_FAILED", 500);
  }
}

// PUT: editar información de la tienda.
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const auth = await getAuthorizedAdmin();

    if ("error" in auth) return auth.error;

    const { adminClient } = auth;

    const body = (await request.json()) as StoreUpdateBody;

    const { name, type, ruc, phone, address, fullName } = body;

    if (
      !isNonEmptyString(name) ||
      !isNonEmptyString(type) ||
      !isNonEmptyString(ruc) ||
      !isNonEmptyString(phone) ||
      !isNonEmptyString(address) ||
      !isNonEmptyString(fullName)
    ) {
      return errorResponse("REQUIRED_FIELDS", 400);
    }

    const cleanName = name.trim();
    const cleanType = type.trim();
    const cleanRuc = ruc.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();
    const cleanFullName = fullName.trim();

    if (!/^\d{11}$/.test(cleanRuc)) {
      return errorResponse("INVALID_RUC", 400);
    }

    if (!/^\d{9}$/.test(cleanPhone)) {
      return errorResponse("INVALID_PHONE", 400);
    }

    const { data: store, error: storeError } = await adminClient
      .from("stores")
      .select("id, owner_user_id")
      .eq("id", id)
      .single();

    if (storeError || !store) {
      return errorResponse("STORE_NOT_FOUND", 404);
    }

    // Comprobar que el RUC no pertenezca a otra tienda.
    const { data: existingStore, error: duplicateError } =
      await adminClient
        .from("stores")
        .select("id")
        .eq("ruc", cleanRuc)
        .neq("id", id)
        .maybeSingle();

    if (duplicateError) throw duplicateError;

    if (existingStore) {
      return errorResponse("DUPLICATE_RUC", 409);
    }

    // Actualizar información de la tienda.
    const { error: updateStoreError } = await adminClient
      .from("stores")
      .update({
        name: cleanName,
        type: cleanType,
        ruc: cleanRuc,
        phone: cleanPhone,
        address: cleanAddress,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateStoreError) throw updateStoreError;

    // Actualizar nombre del administrador.
    const { error: updateProfileError } = await adminClient
      .from("profiles")
      .update({
        full_name: cleanFullName,
      })
      .eq("id", store.owner_user_id);

    if (updateProfileError) {
      throw updateProfileError;
    }

    return NextResponse.json({
      message: "STORE_UPDATED",
    });
  } catch (error) {
    console.error("Error editing store:", error);

    return errorResponse("UPDATE_FAILED", 500);
  }
}

// PATCH: activar o desactivar tienda.
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const auth = await getAuthorizedAdmin();

    if ("error" in auth) return auth.error;

    const { adminClient } = auth;

    const body = await request.json();
    const { isActive } = body;

    if (typeof isActive !== "boolean") {
      return errorResponse("INVALID_STATUS", 400);
    }

    const { data: store, error: storeError } = await adminClient
      .from("stores")
      .select("id, owner_user_id, is_active")
      .eq("id", id)
      .single();

    if (storeError || !store) {
      return errorResponse("STORE_NOT_FOUND", 404);
    }

    // Actualizar estado de la tienda.
    const { error: updateStoreError } = await adminClient
      .from("stores")
      .update({
        is_active: isActive,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateStoreError) throw updateStoreError;

    // Actualizar estado del administrador.
    const { error: updateProfileError } = await adminClient
      .from("profiles")
      .update({ is_active: isActive })
      .eq("id", store.owner_user_id);

    if (updateProfileError) {
      // Revertir el estado de la tienda si falla el perfil.
      const { error: rollbackError } = await adminClient
        .from("stores")
        .update({
          is_active: store.is_active,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (rollbackError) {
        console.error("Error reverting store status:", rollbackError);
      }

      throw updateProfileError;
    }

    return NextResponse.json({
      message: isActive ? "STORE_ACTIVATED" : "STORE_DEACTIVATED",
      isActive,
    });
  } catch (error) {
    console.error("Error updating store status:", error);

    return errorResponse("STATUS_UPDATE_FAILED", 500);
  }
}
