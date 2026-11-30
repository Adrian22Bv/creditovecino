"use client";

import { useState } from "react";
import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";

import {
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
} from "@/src/modules/customers/types/customer.types";

import { useAdminCustomers } from "@/src/modules/admin/hooks/useAdminCustomers";

export default function AdminCustomersPage() {
  const { translations } = useI18n();
  const t = translations.customers;

  const [storeFilter, setStoreFilter] = useState("all");
  const [formStoreId, setFormStoreId] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] =
    useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] =
    useState<Customer | null>(null);

  const {
    customers,
    stores,
    stats,
    filters,
    isLoading,
    isSaving,
    error,
    setFilters,
    resetFilters,
    refresh,
    addCustomer,
    editCustomer,
  } = useAdminCustomers(storeFilter);

  const openCreateForm = () => {
    setSelectedCustomer(null);
    setFormStoreId(storeFilter === "all" ? "" : storeFilter);
    setIsFormOpen(true);
  };

  const openEditForm = (customer: Customer) => {
    setViewingCustomer(null);
    setSelectedCustomer(customer);
    setFormStoreId(customer.store_id);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    if (isSaving) return;

    setIsFormOpen(false);
    setSelectedCustomer(null);
  };

  const handleSubmit = async (
    data: CreateCustomerDTO | UpdateCustomerDTO
  ) => {
    try {
      if (selectedCustomer) {
        await editCustomer(selectedCustomer.id, data);
      } else {
        await addCustomer(data as CreateCustomerDTO);
      }

      setIsFormOpen(false);
      setSelectedCustomer(null);
    } catch (err) {
      console.error("Error saving customer:", err);
    }
  };

  if (isLoading && stores.length === 0 && !error) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <CustomersHeader onAddCustomer={openCreateForm} />

      <CustomersStats stats={stats} />

      <div className="rounded-xl border border-line bg-white p-4">
        <label
          htmlFor="store-filter"
          className="mb-2 block text-sm font-medium text-ink"
        >
          {t.filterByStore}
        </label>

        <select
          id="store-filter"
          value={storeFilter}
          onChange={(event) => setStoreFilter(event.target.value)}
          className="w-full max-w-sm rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
        >
          <option value="all">{t.allStores}</option>

          {stores.map((store) => (
            <option key={store.id} value={store.id}>
              {store.name}
            </option>
          ))}
        </select>
      </div>

      <CustomersFilters
        filters={filters}
        onFiltersChange={setFilters}
        onReset={resetFilters}
      />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={18} />
            {error}
          </div>

          <button
            type="button"
            onClick={() => void refresh()}
            className="inline-flex items-center gap-2 font-semibold"
          >
            <RefreshCw size={15} />
            {t.retry}
          </button>
        </div>
      )}

      <CustomersTable
        customers={customers}
        isLoading={isLoading}
        onEditCustomer={openEditForm}
        onViewCustomer={setViewingCustomer}
      />

      {viewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 className="text-lg font-bold text-ink">
                {t.customerDetails}
              </h2>

              <button
                type="button"
                onClick={() => setViewingCustomer(null)}
                className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-field"
                aria-label={t.close}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <p className="text-xs text-muted">{t.fullName}</p>
                <p className="font-semibold text-ink">
                  {viewingCustomer.full_name}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">{t.store}</p>
                <p className="font-medium text-ink">
                  {stores.find(
                    (store) => store.id === viewingCustomer.store_id
                  )?.name ?? t.unknownStore}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">{t.document}</p>
                <p className="font-medium text-ink">
                  {viewingCustomer.document_type}:{" "}
                  {viewingCustomer.document_number}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">{t.phone}</p>
                <p className="font-medium text-ink">
                  {viewingCustomer.phone || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">{t.email}</p>
                <p className="font-medium text-ink">
                  {viewingCustomer.email || "—"}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">{t.creditLimit}</p>
                <p className="font-semibold text-primary">
                  {new Intl.NumberFormat("es-PE", {
                    style: "currency",
                    currency: viewingCustomer.currency || "PEN",
                  }).format(Number(viewingCustomer.credit_limit || 0))}
                </p>
              </div>

              <div>
                <p className="text-xs text-muted">{t.interestRate}</p>
                <p className="font-medium text-ink">
                  {viewingCustomer.rate_type}:{" "}
                  {(Number(viewingCustomer.rate_value) * 100).toFixed(2)}%
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-line px-6 py-4">
              <button
                type="button"
                onClick={() => setViewingCustomer(null)}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-field"
              >
                {t.close}
              </button>

              <button
                type="button"
                onClick={() => openEditForm(viewingCustomer)}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:brightness-95"
              >
                {t.editCustomer}
              </button>
            </div>
          </div>
        </div>
      )}

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-line bg-white shadow-xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-ink">
                {selectedCustomer
                  ? t.editCustomer
                  : t.registerCustomer}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                disabled={isSaving}
                className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-field disabled:opacity-50"
                aria-label={t.close}
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              {!selectedCustomer && (
                <div>
                  <label
                    htmlFor="customer-store"
                    className="mb-2 block text-sm font-medium text-ink"
                  >
                    {t.customerStore}
                  </label>

                  <select
                    id="customer-store"
                    value={formStoreId}
                    onChange={(event) =>
                      setFormStoreId(event.target.value)
                    }
                    required
                    className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-primary"
                  >
                    <option value="">{t.selectStore}</option>

                    {stores.map((store) => (
                      <option key={store.id} value={store.id}>
                        {store.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {(selectedCustomer || formStoreId) && (
                <CustomerForm
                  key={selectedCustomer?.id ?? formStoreId}
                  customer={selectedCustomer}
                  storeId={formStoreId}
                  isSaving={isSaving}
                  onSubmit={handleSubmit}
                  onCancel={closeForm}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
