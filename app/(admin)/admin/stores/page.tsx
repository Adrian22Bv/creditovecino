"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  X,
  LoaderCircle,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { useStores } from "@/src/modules/stores/hooks/useStores";
import { updateStoreStatus } from "@/src/modules/stores/services/storeService";
import type { StoreListItem } from "@/src/modules/stores/types/store.types";

import StoresHeader from "@/src/modules/stores/components/StoresHeader";
import StoresStats from "@/src/modules/stores/components/StoresStats";
import StoresFilters, {
  type StoreStatusFilter,
} from "@/src/modules/stores/components/StoresFilters";
import StoresTable from "@/src/modules/stores/components/StoresTable";

interface Feedback {
  type: "success" | "error";
  message: string;
}

export default function StoresPage() {
  const router = useRouter();
  const { translations, language } = useI18n();
  const t = translations.stores;

  const { data, isLoading, error, refreshStores } = useStores();

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StoreStatusFilter>("all");
  const [pendingStore, setPendingStore] = useState<StoreListItem | null>(null);
  const [selectedStore, setSelectedStore] = useState<StoreListItem | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const stores = data?.stores ?? [];

  // Traducir códigos de error devueltos por la API.
  const getApiErrorMessage = (code?: string): string => {
    const errors = t.apiErrors;

    if (
      code &&
      Object.prototype.hasOwnProperty.call(errors, code)
    ) {
      return errors[code as keyof typeof errors];
    }

    return t.statusDialog.error;
  };

  // Filtrar tiendas por nombre, RUC, tipo y administrador.
  const filteredStores = useMemo(() => {
    const normalizedSearch = search.toLowerCase().trim();

    return stores.filter((store) => {
      const matchesSearch = [
        store.name,
        store.ruc,
        store.type,
        store.administratorName,
      ].some((value) =>
        value?.toLowerCase().includes(normalizedSearch)
      );

      const matchesStatus =
        status === "all" ||
        (status === "active" && store.isActive) ||
        (status === "inactive" && !store.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [stores, search, status]);

  // Navegar al registro de una nueva tienda.
  const handleCreate = () => {
    router.push("/admin/stores/new");
  };

  // Abrir detalles de una tienda.
  const handleView = (store: StoreListItem) => {
    setSelectedStore(store);
  };

  // Navegar a la edición de una tienda.
  const handleEdit = (store: StoreListItem) => {
    router.push(`/admin/stores/${store.id}/edit`);
  };

  // Abrir confirmación para cambiar el estado.
  const handleToggleStatus = (store: StoreListItem) => {
    setFeedback(null);
    setPendingStore(store);
  };

  // Confirmar activación o desactivación.
  const confirmToggleStatus = async () => {
    if (!pendingStore || isUpdating) return;

    try {
      setIsUpdating(true);

      await updateStoreStatus(
        pendingStore.id,
        !pendingStore.isActive
      );

      await refreshStores();

      setPendingStore(null);

      setFeedback({
        type: "success",
        message: pendingStore.isActive
          ? t.statusDialog.deactivated
          : t.statusDialog.activated,
      });
    } catch (err) {
      setPendingStore(null);

      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? getApiErrorMessage(err.message)
            : t.statusDialog.error,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  // Formatear fechas según el idioma seleccionado.
  const formatDate = (date: string) => {
    return new Intl.DateTimeFormat(
      language === "en"
        ? "en-US"
        : language === "pt"
          ? "pt-BR"
          : "es-PE",
      { dateStyle: "medium" }
    ).format(new Date(date));
  };

  return (
    <div>
      <StoresHeader onCreate={handleCreate} />

      {data && <StoresStats stats={data.stats} />}

      <section className="rounded-xl border border-border bg-surface p-4 shadow-sm">
        <StoresFilters
          search={search}
          status={status}
          onSearchChange={setSearch}
          onStatusChange={setStatus}
        />

        {isLoading ? (
          <p className="py-10 text-center text-secondary">
            {t.loading}
          </p>
        ) : error ? (
          <p className="py-10 text-center text-danger">
            {error}
          </p>
        ) : (
          <StoresTable
            stores={filteredStores}
            onView={handleView}
            onEdit={handleEdit}
            onToggleStatus={handleToggleStatus}
          />
        )}

        {!isLoading && !error && (
          <div className="mt-4 text-xs text-secondary">
            {t.showing} {filteredStores.length} {t.of}{" "}
            {stores.length} {t.store.toLowerCase()}
          </div>
        )}
      </section>

      {/* Modal de confirmación */}
      {pendingStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="status-dialog-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between">
              <div className="flex size-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                <AlertTriangle size={25} />
              </div>

              <button
                type="button"
                onClick={() => setPendingStore(null)}
                disabled={isUpdating}
                className="rounded-lg p-2 text-secondary transition hover:bg-background hover:text-text"
                aria-label={t.statusDialog.close}
              >
                <X size={20} />
              </button>
            </div>

            <h2
              id="status-dialog-title"
              className="text-lg font-semibold text-text"
            >
              {pendingStore.isActive
                ? t.statusDialog.deactivateTitle
                : t.statusDialog.activateTitle}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-secondary">
              {pendingStore.isActive
                ? t.statusDialog.deactivateDescription
                : t.statusDialog.activateDescription}
            </p>

            <div className="mt-4 rounded-lg border border-border bg-background px-4 py-3">
              <p className="text-sm font-semibold text-text">
                {pendingStore.name}
              </p>
              <p className="mt-1 text-xs text-secondary">
                RUC: {pendingStore.ruc}
              </p>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setPendingStore(null)}
                disabled={isUpdating}
                className="rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-secondary transition hover:bg-background disabled:opacity-50"
              >
                {t.statusDialog.cancel}
              </button>

              <button
                type="button"
                onClick={confirmToggleStatus}
                disabled={isUpdating}
                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdating && (
                  <LoaderCircle size={16} className="animate-spin" />
                )}

                {isUpdating
                  ? t.statusDialog.processing
                  : pendingStore.isActive
                    ? t.statusDialog.confirmDeactivate
                    : t.statusDialog.confirmActivate}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de resultado */}
      {feedback && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-dialog-title"
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-6 text-center shadow-xl"
          >
            <div
              className={`mx-auto mb-4 flex size-14 items-center justify-center rounded-full ${
                feedback.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600"
                  : "bg-danger/10 text-danger"
              }`}
            >
              {feedback.type === "success" ? (
                <CheckCircle2 size={30} />
              ) : (
                <AlertTriangle size={30} />
              )}
            </div>

            <h2
              id="feedback-dialog-title"
              className="text-lg font-semibold text-text"
            >
              {feedback.type === "success"
                ? t.statusDialog.successTitle
                : t.statusDialog.errorTitle}
            </h2>

            <p className="mt-2 text-sm text-secondary">
              {feedback.message}
            </p>

            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="mt-6 w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
            >
              {t.statusDialog.close}
            </button>
          </div>
        </div>
      )}

      {/* Modal de detalle de tienda */}
      {selectedStore && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="view-store-title"
            className="w-full max-w-lg rounded-2xl border border-border bg-surface p-6 shadow-xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2
                  id="view-store-title"
                  className="text-xl font-semibold text-text"
                >
                  {t.viewDialog.title}
                </h2>

                <p className="mt-1 text-sm text-secondary">
                  {t.viewDialog.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStore(null)}
                className="rounded-lg p-2 text-secondary transition hover:bg-background hover:text-text"
                aria-label={t.statusDialog.close}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold text-text">
                      {selectedStore.name}
                    </p>

                    <p className="mt-1 text-sm text-secondary">
                      {selectedStore.type}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      selectedStore.isActive
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-red-500/10 text-red-600"
                    }`}
                  >
                    {selectedStore.isActive
                      ? t.statusBadge.active
                      : t.statusBadge.inactive}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-secondary">
                    {t.viewDialog.ruc}
                  </p>
                  <p className="mt-1 font-medium text-text">
                    {selectedStore.ruc}
                  </p>
                </div>

                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-secondary">
                    {t.viewDialog.administrator}
                  </p>
                  <p className="mt-1 font-medium text-text">
                    {selectedStore.administratorName}
                  </p>
                </div>

                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-secondary">
                    {t.viewDialog.customers}
                  </p>
                  <p className="mt-1 font-medium text-text">
                    {selectedStore.customerCount}
                  </p>
                </div>

                <div className="rounded-lg border border-border p-3">
                  <p className="text-xs text-secondary">
                    {t.viewDialog.createdAt}
                  </p>
                  <p className="mt-1 font-medium text-text">
                    {formatDate(selectedStore.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStore(null)}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark"
              >
                {t.viewDialog.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
