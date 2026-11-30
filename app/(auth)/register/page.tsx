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
  User,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { Button } from "@/src/shared/ui";
import { signIn } from "@/src/modules/auth";

export default function RegisterPage() {
  const { translations } = useI18n();
  const t = translations.register;

  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError(t.passwordMinLength);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.passwordMismatch);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName,
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || t.createAccountError);
        return;
      }

      await signIn(email.trim(), password);

      router.replace("/admin/dashboard");
    } catch {
      setError(t.signInAfterRegisterError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative flex min-h-screen flex-col bg-[#EAF4FD]">
      <Link
        href="/"
        className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-primary-dark sm:left-8 sm:top-7 lg:left-10 lg:top-8"
      >
        <ArrowLeft size={21} />
        {t.backHome}
      </Link>

      <div className="flex flex-1 items-center justify-center px-5 pb-10 pt-20 sm:px-8 sm:pb-12 sm:pt-16">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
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
              {t.welcome}
            </p>
          </section>

          <section className="mx-auto w-full max-w-md rounded-md bg-white p-6 shadow-[0_8px_24px_rgba(30,65,100,0.12)] sm:p-9">
            <h1 className="mb-2 text-2xl font-semibold text-ink">
              {t.title}
            </h1>

            <p className="mb-7 text-sm text-muted">
              {t.description}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="fullName"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  {t.fullName}
                </label>

                <div className="flex items-center rounded-md border border-line bg-field px-3">
                  <User size={17} className="shrink-0 text-muted" />

                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    value={fullName}
                    onChange={(event) => setFullName(event.target.value)}
                    placeholder={t.fullNamePlaceholder}
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-muted"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  {t.email}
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
                    placeholder={t.emailPlaceholder}
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-muted"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  {t.password}
                </label>

                <div className="flex items-center rounded-md border border-line bg-field px-3">
                  <LockKeyhole size={17} className="shrink-0 text-muted" />

                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={t.passwordPlaceholder}
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-muted"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 text-muted hover:text-ink"
                    aria-label={
                      showPassword ? t.hidePassword : t.showPassword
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

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-ink"
                >
                  {t.confirmPassword}
                </label>

                <div className="flex items-center rounded-md border border-line bg-field px-3">
                  <LockKeyhole size={17} className="shrink-0 text-muted" />

                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder={t.confirmPasswordPlaceholder}
                    className="w-full min-w-0 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-muted"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="shrink-0 text-muted hover:text-ink"
                    aria-label={
                      showConfirmPassword
                        ? t.hidePassword
                        : t.showPassword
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

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="w-full rounded-md bg-[#2F6EA8] hover:bg-[#245985]"
              >
                {loading ? t.creatingAccount : t.register}
              </Button>
            </form>

            <div className="mt-5 text-center">
              <p className="text-sm text-muted">
                {t.alreadyHaveAccount}
              </p>

              <Link
                href="/login"
                className="text-sm text-ink underline underline-offset-2 transition-colors hover:text-primary-dark"
              >
                {t.login}
              </Link>
            </div>
          </section>
        </div>
      </div>

      <footer className="border-t border-[#D5E2EE] bg-white/50 px-4 py-4 text-center">
        <p className="text-xs text-muted">
          {t.footer}
        </p>
      </footer>
    </main>
  );
}
