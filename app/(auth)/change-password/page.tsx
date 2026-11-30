"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole, Eye, EyeOff } from "lucide-react";

import { createClient } from "@/src/shared/supabase/client";
import { useI18n } from "@/src/shared/i18n";

type AllowedRole = "store_admin" | "customer";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { translations } = useI18n();
  const t = translations.changePassword;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [role, setRole] = useState<AllowedRole | null>(null);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, is_active, must_change_password")
        .eq("id", user.id)
        .single();

      if (!active) return;

      if (
        error ||
        !profile ||
        !["store_admin", "customer"].includes(profile.role) ||
        !profile.is_active
      ) {
        router.replace("/login");
        return;
      }

      if (!profile.must_change_password) {
        router.replace(
          profile.role === "customer" ? "/portal" : "/dashboard"
        );
        return;
      }

      setRole(profile.role as AllowedRole);
      setCheckingSession(false);
    }

    void checkSession();

    return () => {
      active = false;
    };
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  setError("");

  if (password.length < 8 || password.length > 72) {
    setError(t.errors.minLength);
    return;
  }

  if (password !== confirmPassword) {
    setError(t.errors.mismatch);
    return;
  }

  setLoading(true);

  try {
    const supabase = createClient();

    // Obtener el correo antes de actualizar la contraseña.
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user?.email) {
      throw new Error("No se pudo recuperar la sesión del usuario.");
    }

    const response = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ password }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || t.errors.updateFailed);
    }

    // Limpiar la sesión anterior.
    await supabase.auth.signOut({ scope: "local" });

    // Crear una sesión nueva con la contraseña actualizada.
    const { error: signInError } =
      await supabase.auth.signInWithPassword({
        email: user.email,
        password,
      });

    if (signInError) {
      throw new Error(
        "La contraseña se actualizó, pero debes iniciar sesión nuevamente."
      );
    }

    router.replace(result.redirectTo);
    router.refresh();
  } catch (err) {
    setError(
      err instanceof Error ? err.message : t.errors.unexpected
    );
  } finally {
    setLoading(false);
  }
};

  if (checkingSession) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#EAF4FD]">
        <p className="text-sm text-muted">{t.checkingSession}</p>
      </main>
    );
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#EAF4FD] px-5 py-10">
      <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-[0_8px_24px_rgba(30,65,100,0.12)] sm:p-9">
        <div className="mb-6 flex justify-center">
          <div className="grid size-14 place-items-center rounded-full bg-blue-50 text-[#2F6EA8]">
            <LockKeyhole size={27} />
          </div>
        </div>

        <h1 className="text-center text-2xl font-semibold text-ink">
          {t.title}
        </h1>

        <p className="mt-3 text-center text-sm leading-6 text-muted">
          {t.description}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-ink"
            >
              {t.newPassword}
            </label>

            <div className="flex items-center rounded-md border border-line bg-field px-3">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={t.passwordPlaceholder}
                className="w-full min-w-0 bg-transparent px-1 py-3 text-sm text-ink outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-muted hover:text-ink"
                aria-label={showPassword ? t.hidePassword : t.showPassword}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-ink"
            >
              {t.confirmPassword}
            </label>

            <div className="flex items-center rounded-md border border-line bg-field px-3">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={72}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder={t.confirmPlaceholder}
                className="w-full min-w-0 bg-transparent px-1 py-3 text-sm text-ink outline-none"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="text-muted hover:text-ink"
                aria-label={
                  showConfirmPassword ? t.hidePassword : t.showPassword
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md bg-red-50 p-3 text-sm text-danger"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[#2F6EA8] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#245985] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? t.updating : t.submit}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted">
          {t.footer}
        </p>
      </section>
    </main>
  );
}
