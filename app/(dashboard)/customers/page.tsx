
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarDays,
  CreditCard,
  LoaderCircle,
  RefreshCw,
  UserRound,
  Wallet,
  X,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";

import {
  useCustomers,
  CustomersHeader,
  CustomersStats,
  CustomersFilters,
  CustomersTable,
  CustomerForm,
} from "@/src/modules/customers";

import type {
  Customer,
  CreateCustomerDTO,
  UpdateCustomerDTO,
} from "@/src/modules/customers";

interface CustomerDetailsModalProps {
  customer: Customer;
  onClose: () => void;
  onEdit: () => void;
}

function CustomerDetailsModal({
  customer,
  onClose,
  onEdit,
}: CustomerDetailsModalProps) {
  const { language } = useI18n();

  const locale =
    language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE";

  const currency = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: customer.currency || "PEN",
    maximumFractionDigits: 2,
  });

  const percentage = (value: number) =>
    new Intl.NumberFormat(locale, {
      style: "percent",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);

  const registeredDate = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(customer.created_at));

  const Section = ({
    title,
    icon,
    children,
  }: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
  }) => (
    <section className="space-y-4">
      <div className="flex items-center gap-2 border-b border-line pb-3">
        <span className="text-primary">{icon}</span>
        <h3 className="font-semibold text-ink">{title}</h3>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );

  const Detail = ({
    label,
    value,
  }: {
    label: string;
    value: string;
  }) => (
    <div>
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink">{value || "—"}</p>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-line bg-white shadow-xl">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-ink">
              Detalle del cliente
            </h2>
            <p className="mt-0.5 text-sm text-muted">
              Información personal y condiciones de crédito
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-lg text-muted transition hover:bg-field"
            aria-label="Cerrar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-7 p-6">
          {/* Resumen */}
          <div className="flex flex-col gap-4 rounded-xl bg-field p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-muted">Cliente</p>
              <h3 className="mt-1 text-xl font-bold text-ink">
                {customer.full_name}
              </h3>
              <p className="mt-1 text-sm text-muted">
                {customer.document_type}: {customer.document_number}
              </p>
            </div>

            <div className="sm:text-right">
              <p className="text-xs text-muted">Límite de crédito</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {currency.format(Number(customer.credit_limit || 0))}
              </p>
            </div>
          </div>

          {/* Datos personales */}
          <Section
            title="Datos personales"
            icon={<UserRound size={18} />}
          >
            <Detail
              label="Nombre completo"
              value={customer.full_name}
            />
            <Detail
              label="Tipo de documento"
              value={customer.document_type}
            />
            <Detail
              label="Número de documento"
              value={customer.document_number}
            />
            <Detail
              label="Teléfono"
              value={customer.phone || "—"}
            />
            <Detail
              label="Correo electrónico"
              value={customer.email || "—"}
            />
            <Detail
              label="Dirección"
              value={customer.address || "—"}
            />
          </Section>

          {/* Condiciones financieras */}
          <Section
            title="Condiciones financieras"
            icon={<Wallet size={18} />}
          >
            <Detail
              label="Moneda"
              value={
                customer.currency === "USD"
                  ? "Dólares (USD)"
                  : "Soles (PEN)"
              }
            />
            <Detail
              label="Límite de crédito"
              value={currency.format(Number(customer.credit_limit || 0))}
            />
            <Detail
              label="Tipo de tasa"
              value={customer.rate_type}
            />
            <Detail
              label="Tasa de interés"
              value={percentage(Number(customer.rate_value || 0))}
            />

            {customer.rate_type === "TNA" && (
              <Detail
                label="Capitalización"
                value={`${customer.capitalization_days} días`}
              />
            )}

            <Detail
              label="Interés moratorio diario"
              value={percentage(Number(customer.daily_late_rate || 0))}
            />
          </Section>

          {/* Financiamiento */}
          <Section
            title="Plazos y períodos de gracia"
            icon={<CreditCard size={18} />}
          >
            <Detail
              label="Plazo máximo de financiamiento"
              value={`${customer.max_financing_months} ${
                customer.max_financing_months === 1 ? "mes" : "meses"
              }`}
            />
            <Detail
              label="Días de gracia"
              value={`${customer.grace_days} días`}
            />
            <Detail
              label="Tipo de período de gracia"
              value={
                customer.grace_type === "total"
                  ? "Total"
                  : customer.grace_type === "partial"
                    ? "Parcial"
                    : "Ninguna"
              }
            />
          </Section>

          {/* Fechas */}
          <Section
            title="Fechas de crédito"
            icon={<CalendarDays size={18} />}
          >
            <Detail
              label="Día de corte"
              value={`Día ${customer.cutoff_day}`}
            />
            <Detail
              label="Días después del corte"
              value={`${customer.days_after_cutoff} días`}
            />
            <Detail
              label="Fecha de registro"
              value={registeredDate}
            />
          </Section>
        </div>

        <div className="sticky bottom-0 flex justify-end gap-3 border-t border-line bg-white px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line bg-surface px-5 py-2.5 text-sm font-medium text-ink transition hover:bg-field"
          >
            Cerrar
          </button>

          <button
            type="button"
            onClick={onEdit}
            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-95"
          >
            Editar cliente
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CustomersPage() {
  const router = useRouter();
  const { translations, language } = useI18n();
  const t = translations.customers;

  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState<string | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] =
    useState<Customer | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadStore() {
      try {
        setStoreLoading(true);
        setStoreError(null);

        const store = await getCurrentUserStore();

        if (isMounted) {
          setStoreId(store.id);
        }
      } catch (error) {
        if (isMounted) {
          setStoreError(
            error instanceof Error ? error.message : "STORE_LOAD_ERROR"
          );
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

  const {
    customers,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters,
    resetFilters,
    editCustomer,
  } = useCustomers(storeId);

  const openCreateForm = () => {
    router.push("/customers/new");
  };

  const openEditForm = (customer: Customer) => {
    setViewingCustomer(null);
    setSelectedCustomer(customer);
    setIsFormOpen(true);
  };

  const openViewCustomer = (customer: Customer) => {
    setViewingCustomer(customer);
  };

  const closeForm = () => {
    if (isSaving) return;

    setIsFormOpen(false);
    setSelectedCustomer(null);
  };

  const handleSubmit = async (
    data: CreateCustomerDTO | UpdateCustomerDTO
  ) => {
    if (!selectedCustomer) return;

    await editCustomer(selectedCustomer.id, data);

    setIsFormOpen(false);
    setSelectedCustomer(null);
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
        <p className="max-w-md text-sm text-muted">
          {storeError ?? "STORE_NOT_FOUND"}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
        >
          <RefreshCw className="size-4" />
          {language === "en"
            ? "Try again"
            : language === "pt"
              ? "Tentar novamente"
              : "Intentar nuevamente"}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <CustomersHeader onAddCustomer={openCreateForm} />

      <CustomersStats stats={stats} />

      <CustomersFilters
        filters={filters}
        onFiltersChange={setFilters}
        onReset={resetFilters}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <CustomersTable
        customers={customers}
        isLoading={isLoading}
        onEditCustomer={openEditForm}
        onViewCustomer={openViewCustomer}
      />

      {/* Modal de detalle */}
      {viewingCustomer && (
        <CustomerDetailsModal
          customer={viewingCustomer}
          onClose={() => setViewingCustomer(null)}
          onEdit={() => openEditForm(viewingCustomer)}
        />
      )}

      {/* Modal de edición */}
      {isFormOpen && selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-line bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-ink">
                {t.editCustomer}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                className="flex size-9 items-center justify-center rounded-lg text-muted transition hover:bg-field disabled:opacity-50"
                aria-label={t.cancel}
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <CustomerForm
                customer={selectedCustomer}
                storeId={storeId}
                isSaving={isSaving}
                onSubmit={handleSubmit}
                onCancel={closeForm}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
