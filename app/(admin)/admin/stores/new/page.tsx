"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { useI18n } from "@/src/shared/i18n";
import StoreForm from "@/src/modules/stores/components/StoreForm";
import StoreFeedbackModal from "@/src/modules/stores/components/StoreFeedbackModal";

interface Feedback {
  type: "success" | "error";
  message: string;
}

export default function NewStorePage() {
  const router = useRouter();
  const { translations } = useI18n();
  const t = translations.stores;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);

    try {
      const payload = Object.fromEntries(formData.entries());

      const response = await fetch("/api/admin/stores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        const errorMessages: Record<string, string> = {
          "Completa todos los campos obligatorios.": t.errors.required,
          "El RUC debe contener exactamente 11 dígitos.": t.errors.invalidRuc,
          "Ese nombre de usuario ya está registrado.": t.errors.duplicateUsername,
          "Ya existe una tienda registrada con ese RUC.": t.errors.duplicateRuc,
          "No tienes permisos para registrar tiendas.": t.errors.noPermission,
          "Ingresa un correo electrónico válido.": t.errors.invalidEmail,
          "La contraseña debe tener al menos 8 caracteres.": t.errors.shortPassword,
        };

        const message =
          errorMessages[result.error] ||
          (response.status === 500
            ? t.errors.registration
            : result.error || t.errors.unexpected);

        throw new Error(message);
      }

      setFeedback({
        type: "success",
        message: t.success,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error ? error.message : t.errors.unexpected,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseFeedback = () => {
    const wasSuccessful = feedback?.type === "success";

    setFeedback(null);

    if (wasSuccessful) {
      router.push("/admin/stores");
      router.refresh();
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">{t.formTitle}</h1>

        <p className="mt-1 text-sm text-secondary">
          {t.formDescription}
        </p>
      </div>

      <StoreForm
        onCancel={() => router.push("/admin/stores")}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      {feedback && (
        <StoreFeedbackModal
          type={feedback.type}
          message={feedback.message}
          onClose={handleCloseFeedback}
        />
      )}
    </div>
  );
}
