import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({ request });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const pathname = request.nextUrl.pathname;

  const isAdminRoute = pathname.startsWith("/admin");
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isPortalRoute = pathname.startsWith("/portal");
  const isChangePasswordRoute = pathname === "/change-password";

  const isProtectedRoute =
    isAdminRoute ||
    isDashboardRoute ||
    isPortalRoute ||
    isChangePasswordRoute;

  if (!isProtectedRoute) {
    await supabase.auth.getClaims();
    return response;
  }

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  const redirect = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;

    const redirectResponse = NextResponse.redirect(url);

    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });

    return redirectResponse;
  };

  if (error || !claims?.sub) {
    return redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, is_active, must_change_password")
    .eq("id", claims.sub)
    .single();

  if (profileError || !profile || !profile.is_active) {
    return redirect("/login");
  }

  const role = profile.role;

  if (
    (role === "customer" || role === "store_admin") &&
    profile.must_change_password
  ) {
    if (!isChangePasswordRoute) {
      return redirect("/change-password");
    }
  } else if (isChangePasswordRoute) {
    if (role === "customer") {
      return redirect("/portal");
    }

    if (role === "store_admin") {
      return redirect("/dashboard");
    }

    if (role === "general_admin") {
      return redirect("/admin/dashboard");
    }

    return redirect("/login");
  }

  if (isAdminRoute && role !== "general_admin") {
    return redirect(
      role === "store_admin"
        ? "/dashboard"
        : role === "customer"
          ? "/portal"
          : "/login"
    );
  }

  if (isDashboardRoute && role !== "store_admin") {
    return redirect(
      role === "general_admin"
        ? "/admin/dashboard"
        : role === "customer"
          ? "/portal"
          : "/login"
    );
  }

  if (isPortalRoute && role !== "customer") {
    return redirect(
      role === "general_admin"
        ? "/admin/dashboard"
        : role === "store_admin"
          ? "/dashboard"
          : "/login"
    );
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
