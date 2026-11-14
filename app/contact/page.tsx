
"use client";

import Link from "next/link";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, Send, X } from "lucide-react";
import { useI18n } from "@/src/shared/i18n";

type FormData = {
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  message: string;
};

const initialFormData: FormData = {
  fullName: "",
  businessName: "",
  email: "",
  phone: "",
  message: "",
};

export default function ContactPage() {
  const { translations } = useI18n();
  const t = translations.contact;

  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;

    setValidationError("");

    if (name === "phone") {
      const onlyNumbers = value.replace(/\D/g, "").slice(0, 9);

      setFormData((previous) => ({
        ...previous,
        phone: onlyNumbers,
      }));

      return;
    }

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const hasEmptyFields = Object.values(formData).some(
      (value) => !value.trim()
    );

    if (hasEmptyFields) {
      setValidationError(t.requiredFields);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(formData.email.trim())) {
      setValidationError(t.invalidEmail);
      return;
    }

    if (!/^\d{9}$/.test(formData.phone)) {
      setValidationError(t.invalidPhone);
      return;
    }

    setValidationError("");
    setIsSubmitted(true);
  };

  const closeModal = () => {
    setIsSubmitted(false);
    setFormData(initialFormData);
    setValidationError("");
  };

  const fields = [
    {
      name: "fullName",
      label: t.fullName,
      placeholder: t.fullNamePlaceholder,
      type: "text",
    },
    {
      name: "businessName",
      label: t.businessName,
      placeholder: t.businessNamePlaceholder,
      type: "text",
    },
    {
      name: "email",
      label: t.email,
      placeholder: t.emailPlaceholder,
      type: "email",
    },
    {
      name: "phone",
      label: t.phone,
      placeholder: t.phonePlaceholder,
      type: "tel",
    },
  ] as const;

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-canvas to-canvas-deep px-5 py-12">
      <div className="w-full max-w-xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-primary-dark transition-colors hover:text-ink"
        >
          <ArrowLeft size={17} />
          {t.backHome}
        </Link>

        <div className="rounded-2xl border border-line bg-white p-7 shadow-lg sm:p-10">
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-canvas">
              <Send size={25} className="text-primary-dark" />
            </div>

            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {t.title}
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted">
              {t.description}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {fields.map((field) => (
              <div key={field.name}>
                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-semibold text-ink"
                >
                  {field.label}
                </label>

                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  required
                  inputMode={
                    field.name === "phone" ? "numeric" : undefined
                  }
                  maxLength={field.name === "phone" ? 9 : undefined}
                  value={formData[field.name]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                  className="h-12 w-full rounded-lg border border-line bg-field px-4 text-sm text-ink outline-none transition focus:border-primary-dark focus:ring-2 focus:ring-primary/20"
                />
              </div>
            ))}

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-semibold text-ink"
              >
                {t.message}
              </label>

              <textarea
                id="message"
                name="message"
                rows={3}
                required
                value={formData.message}
                onChange={handleChange}
                placeholder={t.messagePlaceholder}
                className="w-full resize-none rounded-lg border border-line bg-field px-4 py-3 text-sm text-ink outline-none transition focus:border-primary-dark focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <button
              type="submit"
              className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary-dark text-sm font-semibold text-white transition-colors hover:bg-ink"
            >
              <Send size={17} />
              {t.submit}
            </button>

            {validationError && (
              <p className="text-center text-sm text-danger" role="alert">
                {validationError}
              </p>
            )}
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          {t.alreadyHaveAccount}{" "}
          <Link
            href="/login"
            className="font-semibold text-primary-dark hover:underline"
          >
            {t.login}
          </Link>
        </p>
      </div>

      {isSubmitted && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="success-title"
        >
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-8 text-center shadow-2xl">
            <button
              type="button"
              onClick={closeModal}
              aria-label={t.close}
              className="absolute right-4 top-4 rounded-lg p-2 text-muted transition hover:bg-field hover:text-ink"
            >
              <X size={20} />
            </button>

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2 size={36} className="text-success" />
            </div>

            <h2
              id="success-title"
              className="text-xl font-bold text-ink"
            >
              {t.successTitle}
            </h2>

            <p className="mt-3 text-sm leading-6 text-muted">
              {t.successDescription}
            </p>

            <button
              type="button"
              onClick={closeModal}
              className="mt-7 h-11 w-full rounded-lg bg-primary-dark text-sm font-semibold text-white transition hover:bg-ink"
            >
              {t.accept}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
