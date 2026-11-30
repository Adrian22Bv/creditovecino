"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import { Button } from "@/src/shared/ui";
import { useI18n } from "@/src/shared/i18n";
import { signIn } from "@/src/modules/auth";

export default function LoginPage() {
  const router = useRouter();
  const { translations } = useI18n();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const profile = await signIn(email.trim(), password);

      // Obligar a cambiar la contraseña temporal.
      if (
        profile.must_change_password &&
        (profile.role === "store_admin" || profile.role === "customer")
      ) {
        router.replace("/change-password");
        return;
      }

      // Redirección según el rol.
      if (profile.role === "general_admin") {
        router.replace("/admin/dashboard");
        return;
      }

      if (profile.role === "store_admin") {
        router.replace("/dashboard");
        return;
      }

      if (profile.role === "customer") {
        router.replace("/portal");
        return;
      }

      setError(translations.authErrors.generalError);
    } catch (err) {
      const errorCode = err instanceof Error ? err.message : "";

      const errorMessages: Record<string, string> = {
        INVALID_CREDENTIALS: translations.authErrors.invalidCredentials,
        PROFILE_NOT_FOUND: translations.authErrors.profileNotFound,
        ACCOUNT_INACTIVE: translations.authErrors.accountInactive,
      };

      setError(
        errorMessages[errorCode] ?? translations.authErrors.generalError
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col bg-[#EAF4FD]">
      {/* Back to home */}
      <Link
        href="/"
        className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary-dark sm:left-8 sm:top-7 lg:left-10 lg:top-8"
      >
        <ArrowLeft size={21} />
        {translations.login.backHome}
      </Link>

      {/* Main content */}
      <div className="flex flex-1 items-center justify-center px-5 pb-10 pt-20 sm:px-8 sm:pb-12 sm:pt-16">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Brand presentation */}
          <section className="flex flex-col items-center text-center">
            <Image
              src="/images/creditovecino-logo.jpeg"
              alt="CréditoVecino"
              width={420}
              height={320}
              priority
              sizes="(max-width: 640px) 85vw, (max-width: 1024px) 50vw, 380px"
              className="mb-5 h-auto w-full max-w-[320px] object-contain sm:max-w-[380px]"
            />

            <p className="max-w-sm text-base leading-6 text-ink sm:text-lg">
              {translations.login.brandDescription}
            </p>
          </section>

          {/* Login form */}
          <section className="mx-auto w-full max-w-md rounded-md bg-white p-6 shadow-[0_8px_24px_rgba(30,65,100,0.12)] sm:p-9">
            <h1 className="mb-7 text-2xl font-semibold text-ink">
              {translations.login.title}
            </h1>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  {translations.login.email}
                </label>

                <div className="flex items-center rounded-md border border-line bg-field px-3">
                  <Mail size={17} className="shrink-0 text-muted" />

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={translations.login.emailPlaceholder}
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-muted"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  {translations.login.password}
                </label>

                <div className="flex items-center rounded-md border border-line bg-field px-3">
                  <LockKeyhole size={17} className="shrink-0 text-muted" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={translations.login.passwordPlaceholder}
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-muted"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-muted transition-colors hover:text-ink"
                    aria-label={
                      showPassword
                        ? translations.login.hidePassword
                        : translations.login.showPassword
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Forgot password */}
              <div className="text-right">
                <Link
                  href=""
                  className="text-sm text-ink underline underline-offset-2 transition-colors hover:text-primary-dark"
                >
                  {translations.login.forgotPassword}
                </Link>
              </div>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="rounded-md bg-red-50 p-3 text-sm text-danger"
                >
                  {error}
                </p>
              )}

              {/* Submit */}
              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full rounded-md bg-[#2F6EA8] hover:bg-[#245985]"
              >
                {loading
                  ? translations.login.loading
                  : translations.login.submit}
              </Button>
            </form>

            {/* Request access */}
            <div className="mt-5 text-center">
              <p className="mb-1 text-sm text-muted">
                {translations.login.accessPrompt}
              </p>

              <Link
                href="/register"
                className="text-sm text-ink underline underline-offset-2 transition-colors hover:text-primary-dark"
              >
                {translations.login.signUp}
              </Link>
            </div>
          </section>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-[#D5E2EE] bg-white/50 px-4 py-4 text-center">
        <p className="text-xs text-muted">
          © 2026 Universidad Peruana de Ciencias Aplicadas
        </p>
      </footer>
    </main>
  );
}