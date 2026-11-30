
import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import { createAdminClient } from "@/src/shared/supabase/admin";

function errorResponse(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

// Verificar autenticación y permisos del usuario.
async function getAuthorizedUser() {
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
    .select("id, role, is_active, must_change_password")
    .eq("id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    !["store_admin", "customer"].includes(profile.role) ||
    !profile.is_active
  ) {
    return {
      error: errorResponse("FORBIDDEN", 403),
    };
  }

  if (!profile.must_change_password) {
    return {
      error: errorResponse("NO_PENDING_PASSWORD_CHANGE", 400),
    };
  }

  return {
    adminClient,
    user,
    profile,
  };
}

// POST: actualizar contraseña temporal.
export async function POST(request: Request) {
  try {
    const auth = await getAuthorizedUser();

    if ("error" in auth) {
      return auth.error;
    }

    const { adminClient, user, profile } = auth;

    const body = await request.json();
    const password = body.password;

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return errorResponse("INVALID_PASSWORD", 400);
    }

    // Actualizar contraseña en Supabase Auth.
    const { error: passwordError } =
      await adminClient.auth.admin.updateUserById(user.id, {
        password,
      });

    if (passwordError) {
      console.error("Error updating password:", passwordError);
      return errorResponse("PASSWORD_UPDATE_FAILED", 500);
    }

    // Desactivar la obligación de cambiar contraseña.
    const { error: profileError } = await adminClient
      .from("profiles")
      .update({ must_change_password: false })
      .eq("id", user.id);

    if (profileError) {
      console.error("Error updating profile:", profileError);

      return errorResponse("PROFILE_UPDATE_FAILED", 500);
    }

    return NextResponse.json({
      message: "PASSWORD_UPDATED",
      redirectTo:
        profile.role === "customer" ? "/portal" : "/dashboard",
    });
  } catch (error) {
    console.error("Change password error:", error);
    return errorResponse("PASSWORD_UPDATE_FAILED", 500);
  }
}
