"use client";

import { useState } from "react";
import { ShoppingBag, RefreshCw } from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { useAdminPurchases } from "@/src/modules/admin/hooks/useAdminPurchases";
import AdminPurchasesTable from "@/src/modules/admin/components/AdminPurchasesTable";

import PurchasesStats from "@/src/modules/purchases/components/PurchasesStats";
import PurchasesFilters from "@/src/modules/purchases/components/PurchasesFilters";

export default function AdminPurchasesPage() {
  const { translations } = useI18n();
  const t = translations.adminPurchases;

  const [storeId, setStoreId] = useState("all");

  const {
    purchases,
    stores,
    totalPurchases,
    cashPurchases,
    creditPurchases,
    filters,
    isLoading,
    error,
    setFilters,
    resetFilters,
    refresh,
  } = useAdminPurchases(storeId);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-gray-700" />
            <h1 className="text-2xl font-bold text-gray-900">
              {t.title}
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            {t.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refresh()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          {t.refresh}
        </button>
      </div>

      {/* Estadísticas */}
      <PurchasesStats
        totalPurchases={totalPurchases}
        cashPurchases={cashPurchases}
        creditPurchases={creditPurchases}
      />

      {/* Filtros */}
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h2 className="font-semibold text-gray-900">
            {t.searchFilters}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t.filtersDescription}
          </p>
        </div>

        <div className="max-w-sm">
          <label
            htmlFor="store-filter"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            {t.store}
          </label>

          <select
            id="store-filter"
            value={storeId}
            onChange={(event) => setStoreId(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">{t.allStores}</option>
            {stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </div>

        <PurchasesFilters
          filters={filters}
          onFiltersChange={setFilters}
          onReset={() => {
            resetFilters();
            setStoreId("all");
          }}
        />
      </div>

      {/* Resultados */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            {t.registeredPurchases}
          </h2>
          <span className="text-sm text-gray-500">
            {t.results.replace("{count}", String(purchases.length))}
          </span>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => void refresh()}
              className="mt-2 text-sm font-medium text-red-700 underline"
            >
              {t.retry}
            </button>
          </div>
        ) : (
          <AdminPurchasesTable
            purchases={purchases}
            loading={isLoading}
          />
        )}
      </div>
    </div>
  );
}
