
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, LoaderCircle, Users } from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";

import {
  useCustomers,
  CustomerForm,
} from "@/src/modules/customers";

import type {
  CreateCustomerDTO,
  UpdateCustomerDTO,
} from "@/src/modules/customers";

export default function NewCustomerPage() {
  const router = useRouter();
  const { translations } = useI18n();
  const t = translations.customers;

  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadStore() {
      try {
        const store = await getCurrentUserStore();

        if (isMounted) {
          setStoreId(store.id);
        }
      } catch {
        if (isMounted) {
          setStoreError(true);
        }
      } finally {
        if (isMounted) {
          setStoreLoading(false);
        }
      }
    }

    void loadStore();

    return () => {
      isMounted = false;
    };
  }, []);

  const { addCustomer, isSaving } = useCustomers(storeId);

  const handleSubmit = async (
    data: CreateCustomerDTO | UpdateCustomerDTO
  ) => {
    await addCustomer(data as CreateCustomerDTO);
    router.push("/customers");
  };

  if (storeLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  if (storeError || !storeId) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-red-500" />

        <p className="font-semibold">{t.loadError}</p>

        <button
          type="button"
          onClick={() => router.push("/customers")}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          {t.cancel}
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-10">
      {/* Encabezado */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
            <Users className="size-5" />
          </div>

          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">
              {t.addCustomer}
            </h1>

            <p className="mt-1 text-sm text-muted">
              {t.fullName} · {t.documentType} · {t.creditLimit}
            </p>
          </div>
        </div>
      </div>

      {/* Formulario */}
      <div className="rounded-xl border border-line bg-white p-6 shadow-sm">
        <h2 className="mb-6 border-b border-line pb-4 text-base font-semibold text-ink">
          {t.addCustomer}
        </h2>

        <CustomerForm
          storeId={storeId}
          isSaving={isSaving}
          onSubmit={handleSubmit}
          onCancel={() => router.push("/customers")}
        />
      </div>
    </div>
  );
}
