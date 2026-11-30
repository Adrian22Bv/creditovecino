
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { createAdminClient } from "@/src/shared/supabase/admin";

export async function POST(request: NextRequest) {
  let createdUserId: string | null = null;

  try {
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
              // Cookies may be read-only in this context.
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
      return NextResponse.json(
        { error: "Debes iniciar sesión." },
        { status: 401 }
      );
    }

    const adminClient = createAdminClient();

    // Verify general administrator role
    const { data: currentProfile, error: profileError } =
      await adminClient
        .from("profiles")
        .select("id, role, is_active")
        .eq("id", user.id)
        .single();

    if (
      profileError ||
      !currentProfile ||
      currentProfile.role !== "general_admin" ||
      !currentProfile.is_active
    ) {
      return NextResponse.json(
        { error: "No tienes permisos para registrar tiendas." },
        { status: 403 }
      );
    }

    // Read form data
    const body = await request.json();

    const name = String(body.name ?? "").trim();
    const type = String(body.type ?? "").trim();
    const ruc = String(body.ruc ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();

    const fullName = String(body.fullName ?? "").trim();
    const username = String(body.username ?? "").trim().toLowerCase();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    const mustChangePassword =
      body.requirePasswordChange === true ||
      body.requirePasswordChange === "on";

    // Required fields
    if (
      !name ||
      !type ||
      !ruc ||
      !phone ||
      !address ||
      !fullName ||
      !username ||
      !email ||
      !password
    ) {
      return NextResponse.json(
        { error: "Completa todos los campos obligatorios." },
        { status: 400 }
      );
    }

    // Validate RUC
    if (!/^\d{11}$/.test(ruc)) {
      return NextResponse.json(
        { error: "El RUC debe contener exactamente 11 dígitos." },
        { status: 400 }
      );
    }

    // Validate username
    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "El usuario debe tener entre 3 y 30 caracteres: letras, números o guion bajo.",
        },
        { status: 400 }
      );
    }

    // Validate password
    if (password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    // Check duplicate RUC
    const { data: existingStore, error: rucError } = await adminClient
      .from("stores")
      .select("id")
      .eq("ruc", ruc)
      .maybeSingle();

    if (rucError) {
      throw new Error("No se pudo verificar el RUC.");
    }

    if (existingStore) {
      return NextResponse.json(
        { error: "Ya existe una tienda registrada con ese RUC." },
        { status: 409 }
      );
    }

    // Check duplicate username
    const { data: existingUsername, error: usernameError } =
      await adminClient
        .from("profiles")
        .select("id")
        .ilike("username", username)
        .maybeSingle();

    if (usernameError) {
      throw new Error("No se pudo verificar el nombre de usuario.");
    }

    if (existingUsername) {
      return NextResponse.json(
        { error: "Ese nombre de usuario ya está registrado." },
        { status: 409 }
      );
    }

    // Create authentication user
    const { data: authData, error: createUserError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
          username,
        },
      });

    if (createUserError || !authData.user) {
      return NextResponse.json(
        {
          error:
            createUserError?.message ||
            "No se pudo crear el administrador.",
        },
        { status: 400 }
      );
    }

    createdUserId = authData.user.id;

    // Create profile
    const { error: insertProfileError } = await adminClient
      .from("profiles")
      .insert({
        id: createdUserId,
        full_name: fullName,
        username,
        role: "store_admin",
        is_active: true,
        must_change_password: mustChangePassword,
      });

    if (insertProfileError) {
      throw new Error("No se pudo crear el perfil del administrador.");
    }

    // Create store
    const { error: insertStoreError } = await adminClient
      .from("stores")
      .insert({
        owner_user_id: user.id,
        store_admin_user_id: createdUserId,
        name,
        type,
        ruc,
        phone,
        address,
        is_active: true,
      });
    
    if (insertStoreError) {
      throw new Error("No se pudo registrar la tienda.");
    }

    if (insertStoreError) {
      throw new Error("No se pudo registrar la tienda.");
    }

    return NextResponse.json(
      {
        message: "Tienda registrada correctamente.",
        userId: createdUserId,
      },
      { status: 201 }
    );
  } catch {
    // Roll back created records if registration fails
    if (createdUserId) {
      try {
        const adminClient = createAdminClient();

        await adminClient
          .from("stores")
          .delete()
          .eq("store_admin_user_id", createdUserId);

        await adminClient
          .from("profiles")
          .delete()
          .eq("id", createdUserId);

        await adminClient.auth.admin.deleteUser(createdUserId);
      } catch {
        // Rollback could not be completed.
      }
    }

    return NextResponse.json(
      {
        error:
          "No se pudo registrar la tienda. Inténtalo nuevamente.",
      },
      { status: 500 }
    );
  }
}
