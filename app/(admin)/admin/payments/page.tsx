"use client";

import { useState } from "react";
import {
  Wallet,
  RefreshCw,
  TrendingUp,
  Clock,
  Receipt,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { useAdminPayments } from "@/src/modules/admin/hooks/useAdminPayments";
import AdminPaymentsTable from "@/src/modules/admin/components/AdminPaymentsTable";

export default function AdminPaymentsPage() {
  const { translations, language } = useI18n();
  const t = translations.adminPayments;

  const [storeId, setStoreId] = useState("all");

  const {
    paymentLists,
    stores,
    totalLists,
    totalCollected,
    totalPending,
    filters,
    isLoading,
    error,
    setFilters,
    resetFilters,
    refresh,
  } = useAdminPayments(storeId);

  const currency = (amount: number) =>
    new Intl.NumberFormat(
      language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE",
      {
        style: "currency",
        currency: "PEN",
      }
    ).format(amount);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Wallet className="h-6 w-6 text-gray-700" />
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
          <RefreshCw
            className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
          />
          {t.refresh}
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{t.paymentRecords}</p>
            <Receipt className="h-5 w-5 text-blue-500" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {totalLists}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{t.totalCollected}</p>
            <TrendingUp className="h-5 w-5 text-green-500" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {currency(totalCollected)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">{t.pendingPayments}</p>
            <Clock className="h-5 w-5 text-yellow-500" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900">
            {totalPending}
          </p>
        </div>
      </div>

      <section className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
        <div>
          <h2 className="font-semibold text-gray-900">
            {t.searchFilters}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            {t.filtersDescription}
          </p>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label
              htmlFor="payment-store"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              {t.store}
            </label>
            <select
              id="payment-store"
              value={storeId}
              onChange={(event) => setStoreId(event.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">{t.allStores}</option>
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="payment-search"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              {t.searchCustomer}
            </label>
            <input
              id="payment-search"
              value={filters.search}
              onChange={(event) =>
                setFilters({ search: event.target.value })
              }
              placeholder={t.searchPlaceholder}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label
              htmlFor="payment-status"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              {t.status}
            </label>
            <select
              id="payment-status"
              value={filters.status}
              onChange={(event) =>
                setFilters({
                  status: event.target.value as typeof filters.status,
                })
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">{t.allStatuses}</option>
              <option value="paid">{t.paid}</option>
              <option value="pending">{t.pending}</option>
              <option value="inactive">{t.inactive}</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => {
              resetFilters();
              setStoreId("all");
            }}
            className="text-sm font-medium text-blue-600 hover:text-blue-800"
          >
            {t.clearFilters}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            {t.paymentRegistry}
          </h2>
          <span className="text-sm text-gray-500">
            {t.results.replace("{count}", String(paymentLists.length))}
          </span>
        </div>

        {error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={() => void refresh()}
              className="ml-2 font-semibold underline"
            >
              {t.retry}
            </button>
          </div>
        ) : (
          <AdminPaymentsTable
            paymentLists={paymentLists}
            loading={isLoading}
          />
        )}
      </section>
    </div>
  );
}
