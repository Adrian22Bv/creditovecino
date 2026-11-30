"use client";

import {
  BarChart3,
  CreditCard,
  DollarSign,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { useAdminReports } from "@/src/modules/admin/hooks/useAdminReports";
import AdminReportsTable from "@/src/modules/admin/components/AdminReportsTable";

export default function AdminReportsPage() {
  const { translations, language } = useI18n();
  const t = translations.adminReports;

  const {
    data,
    storeId,
    setStoreId,
    search,
    setSearch,
    isLoading,
    error,
    refresh,
  } = useAdminReports();

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(
      language === "pt" ? "pt-BR" : language === "en" ? "en-US" : "es-PE",
      {
        style: "currency",
        currency: "PEN",
      }
    ).format(amount);

  const stats = [
    {
      label: t.creditSales,
      value: formatCurrency(data.totalPurchases),
      icon: CreditCard,
    },
    {
      label: t.totalCollected,
      value: formatCurrency(data.totalPayments),
      icon: DollarSign,
    },
    {
      label: t.interestAndLateFees,
      value: formatCurrency(data.totalInterest + data.totalLateFees),
      icon: TrendingUp,
    },
    {
      label: t.outstandingBalance,
      value: formatCurrency(data.outstandingBalance),
      icon: BarChart3,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t.subtitle}
          </p>
        </div>

        <button
          onClick={() => void refresh()}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {t.refresh}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-xl border border-gray-200 bg-white p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.label}</p>
                <Icon size={20} className="text-gray-400" />
              </div>
              <p className="mt-3 text-xl font-bold text-gray-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="mb-4 font-semibold text-gray-900">
          {t.currentAccounts}
        </h2>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500 sm:flex-1"
          />

          <select
            value={storeId}
            onChange={(event) => setStoreId(event.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">{t.allStores}</option>
            {data.stores.map((store) => (
              <option key={store.id} value={store.id}>
                {store.name}
              </option>
            ))}
          </select>
        </div>

        {error ? (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <AdminReportsTable
            accounts={data.accounts}
            isLoading={isLoading}
          />
        )}
      </div>
    </div>
  );
}
