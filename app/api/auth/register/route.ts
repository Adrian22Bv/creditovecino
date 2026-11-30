import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/src/shared/supabase/admin";

export async function POST(request: NextRequest) {
  let createdUserId: string | null = null;

  try {
    const body = await request.json();

    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!fullName || !email || !password) {
      return NextResponse.json(
        { error: "Completa todos los campos obligatorios." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Ingresa un correo electrónico válido." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 }
      );
    }

    const adminClient = createAdminClient();

    const { data: authData, error: authError } =
      await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          full_name: fullName,
        },
      });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message ?? "No se pudo crear la cuenta." },
        { status: 400 }
      );
    }

    createdUserId = authData.user.id;

    const { error: profileError } = await adminClient
      .from("profiles")
      .insert({
        id: createdUserId,
        full_name: fullName,
        role: "general_admin",
        is_active: true,
        must_change_password: false,
      });

    if (profileError) {
      throw new Error("No se pudo crear el perfil.");
    }

    return NextResponse.json(
      { message: "Cuenta creada correctamente." },
      { status: 201 }
    );
  } catch {
    if (createdUserId) {
      try {
        const adminClient = createAdminClient();

        await adminClient
          .from("profiles")
          .delete()
          .eq("id", createdUserId);

        await adminClient.auth.admin.deleteUser(createdUserId);
      } catch {
      }
    }

    return NextResponse.json(
      { error: "No se pudo crear la cuenta. Inténtalo nuevamente." },
      { status: 500 }
    );
  }
}
