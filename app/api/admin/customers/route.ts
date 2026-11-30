
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { createAdminClient } from "@/src/shared/supabase/admin";

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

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

export async function POST(request: NextRequest) {
  let createdUserId: string | null = null;

  const adminClient = createAdminClient();

  try {
    // Verificar autenticación.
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
      return errorResponse("UNAUTHORIZED", 401);
    }

    // Verificar que el usuario sea un administrador de tienda activo.
    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id, role, is_active")
      .eq("id", user.id)
      .single();

    if (
      profileError ||
      !profile ||
      profile.role !== "store_admin" ||
      !profile.is_active
    ) {
      return errorResponse("FORBIDDEN", 403);
    }

    // Leer los datos recibidos.
    const body = (await request.json()) as Record<string, unknown>;

    const storeId = body.store_id;
    const fullName = body.full_name;
    const documentType = body.document_type;
    const documentNumber = body.document_number;
    const email = body.email;
    const password = body.temporary_password;

    // Validar campos obligatorios.
    if (
      !isNonEmptyString(storeId) ||
      !isNonEmptyString(fullName) ||
      !isNonEmptyString(documentType) ||
      !isNonEmptyString(documentNumber) ||
      !isNonEmptyString(email) ||
      !isNonEmptyString(password)
    ) {
      return errorResponse("REQUIRED_FIELDS", 400);
    }

    const cleanStoreId = storeId.trim();
    const cleanFullName = fullName.trim();
    const cleanDocumentType = documentType.trim();
    const cleanDocumentNumber = documentNumber.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Validar correo electrónico.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return errorResponse("INVALID_EMAIL", 400);
    }

    // Validar contraseña temporal.
    if (password.length < 8 || password.length > 72) {
      return errorResponse("INVALID_PASSWORD", 400);
    }

    const requirePasswordChange =
      body.require_password_change === true;

    // Verificar que la tienda pertenezca al administrador.
    const { data: store, error: storeError } = await adminClient
      .from("stores")
      .select("id, store_admin_user_id, is_active")
      .eq("id", cleanStoreId)
      .single();

    if (storeError || !store) {
      return errorResponse("STORE_NOT_FOUND", 404);
    }

    if (store.store_admin_user_id !== user.id) {
      return errorResponse("STORE_ACCESS_DENIED", 403);
    }

    if (!store.is_active) {
      return errorResponse("STORE_INACTIVE", 403);
    }

    // Comprobar documento duplicado dentro de la tienda.
    const { data: existingCustomer, error: duplicateError } =
      await adminClient
        .from("customers")
        .select("id")
        .eq("store_id", cleanStoreId)
        .eq("document_number", cleanDocumentNumber)
        .maybeSingle();

    if (duplicateError) {
      throw duplicateError;
    }

    if (existingCustomer) {
      return errorResponse("DUPLICATE_DOCUMENT", 409);
    }

    // Crear usuario en Supabase Auth.
    const { data: authData, error: createUserError } =
      await adminClient.auth.admin.createUser({
        email: cleanEmail,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: cleanFullName,
        },
      });

    if (createUserError || !authData.user) {
      return errorResponse(
        createUserError?.message || "USER_CREATE_FAILED",
        400
      );
    }

    createdUserId = authData.user.id;

    // Crear perfil del cliente.
    const { error: insertProfileError } = await adminClient
      .from("profiles")
      .insert({
        id: createdUserId,
        full_name: cleanFullName,
        role: "customer",
        is_active: true,
        must_change_password: requirePasswordChange,
      });

    if (insertProfileError) {
      throw insertProfileError;
    }

    // Registrar cliente y vincularlo con su cuenta.
    const { data: customer, error: insertCustomerError } =
      await adminClient
        .from("customers")
        .insert({
          store_id: cleanStoreId,
          user_id: createdUserId,

          full_name: cleanFullName,
          document_type: cleanDocumentType,
          document_number: cleanDocumentNumber,
          phone: body.phone || null,
          email: cleanEmail,
          address: body.address || null,

          credit_limit: Number(body.credit_limit),
          currency: body.currency,
          rate_type: body.rate_type,
          rate_value: Number(body.rate_value),
          capitalization_days: Number(body.capitalization_days),
          grace_days: Number(body.grace_days),
          grace_type: body.grace_type,
          daily_late_rate: Number(body.daily_late_rate),
          max_financing_months: Number(body.max_financing_months),

          cutoff_day: Number(body.cutoff_day),
          days_after_cutoff: Number(body.days_after_cutoff),
          payment_day_of_month: Number(body.payment_day_of_month),
        })
        .select(CUSTOMER_SELECT)
        .single();

    if (insertCustomerError || !customer) {
      throw insertCustomerError || new Error("CUSTOMER_CREATE_FAILED");
    }

    return NextResponse.json(
      {
        message: "CUSTOMER_CREATED",
        customer,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating customer:", error);

    // Revertir los registros creados si algo falla.
    if (createdUserId) {
      try {
        await adminClient
          .from("customers")
          .delete()
          .eq("user_id", createdUserId);

        await adminClient
          .from("profiles")
          .delete()
          .eq("id", createdUserId);

        await adminClient.auth.admin.deleteUser(createdUserId);
      } catch (rollbackError) {
        console.error("Customer rollback failed:", rollbackError);
      }
    }

    return errorResponse("CUSTOMER_CREATE_FAILED", 500);
  }
}
