
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useI18n } from "@/src/shared/i18n";

import StoreForm, {
  StoreFormData,
} from "@/src/modules/stores/components/StoreForm";

import StoreFeedbackModal from "@/src/modules/stores/components/StoreFeedbackModal";

export default function EditStorePage() {
  const params = useParams();
  const router = useRouter();
  const { translations: t } = useI18n();

  const storeId = params.id as string;
  const apiErrors = t.stores.apiErrors;

  const [store, setStore] = useState<StoreFormData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Convierte los códigos de error de la API al idioma seleccionado.
  const getApiErrorMessage = (code?: string): string => {
    if (
      code &&
      Object.prototype.hasOwnProperty.call(apiErrors, code)
    ) {
      return apiErrors[code as keyof typeof apiErrors];
    }

    return apiErrors.UNEXPECTED;
  };

  // Obtener información de la tienda.
  useEffect(() => {
    let isMounted = true;

    const fetchStore = async () => {
      try {
        const response = await fetch(`/api/admin/stores/${storeId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(getApiErrorMessage(data.error));
        }

        if (!data.store) {
          throw new Error(apiErrors.LOAD_FAILED);
        }

        if (isMounted) {
          setStore({
            name: data.store.name,
            type: data.store.type,
            ruc: data.store.ruc,
            phone: data.store.phone ?? "",
            address: data.store.address ?? "",
            fullName: data.store.fullName ?? "",
          });
        }
      } catch (error) {
        if (isMounted) {
          setFeedback({
            type: "error",
            message:
              error instanceof Error
                ? error.message
                : apiErrors.UNEXPECTED,
          });
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    if (storeId) {
      fetchStore();
    }

    return () => {
      isMounted = false;
    };
  }, [storeId, apiErrors]);

  // Guardar cambios.
  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);

    try {
      const payload = Object.fromEntries(formData.entries());

      const response = await fetch(`/api/admin/stores/${storeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(getApiErrorMessage(data.error));
      }

      setFeedback({
        type: "success",
        message: t.stores.editSuccess,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : apiErrors.UNEXPECTED,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cerrar modal y regresar al listado si se guardó correctamente.
  const handleFeedbackClose = () => {
    const wasSuccessful = feedback?.type === "success";

    setFeedback(null);

    if (wasSuccessful) {
      router.push("/admin/stores");
      router.refresh();
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-gray-500">
          {t.stores.loadingEdit}
        </p>
      </div>
    );
  }

  if (!store) {
    return (
      <>
        <div className="p-6">
          <button
            type="button"
            onClick={() => router.push("/admin/stores")}
            className="text-sm text-blue-600 hover:underline"
          >
            {t.stores.backToStores}
          </button>
        </div>

        {feedback && (
          <StoreFeedbackModal
            type={feedback.type}
            message={feedback.message}
            onClose={handleFeedbackClose}
          />
        )}
      </>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl p-6">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => router.push("/admin/stores")}
          className="mb-4 text-sm text-blue-600 hover:underline"
        >
          {t.stores.backToStores}
        </button>

        <h1 className="text-2xl font-bold text-gray-900">
          {t.stores.editTitle}
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          {t.stores.editDescription}
        </p>
      </div>

      <StoreForm
        initialData={store}
        isEditing
        onCancel={() => router.push("/admin/stores")}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
      />

      {feedback && (
        <StoreFeedbackModal
          type={feedback.type}
          message={feedback.message}
          onClose={handleFeedbackClose}
        />
      )}
    </div>
  );
}
