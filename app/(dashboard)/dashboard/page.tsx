"use client";

import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { useStoreDashboard } from "@/src/modules/store-dashboard/hooks/useStoreDashboard";
import StoreDashboardStats from "@/src/modules/store-dashboard/components/StoreDashboardStats";
import StoreRecentOperations from "@/src/modules/store-dashboard/components/StoreRecentOperations";

export default function StoreDashboardPage() {
  const { translations, language } = useI18n();
  const { data, isLoading, error } = useStoreDashboard();

  const t = translations.storeDashboard;

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary-dark" />
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-red-500" />

        <p className="font-semibold">{t.loadError}</p>

        <p className="max-w-md text-sm text-muted">
          {error ?? "DASHBOARD_LOAD_ERROR"}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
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
    <div className="pb-8">
      <header className="mb-8">
        <h1 className="text-2xl font-bold sm:text-[28px]">
          {t.dashboardHeading}
        </h1>

        <p className="mt-2 text-sm text-muted">
          {t.dashboardSubtitle}
        </p>
      </header>

      <StoreDashboardStats
        stats={data.stats}
        language={language}
        translations={{
          customers: t.customers,
          purchases: t.purchases,
          credits: t.credits,
          pending: t.pending,
        }}
      />

      <StoreRecentOperations
        operations={data.recentOperations}
        language={language}
        translations={{
          title: t.operations,
          purchase: t.purchase,
          customer: t.customer,
          date: t.date,
          amount: t.amount,
          modality: t.modality,
          status: t.status,
          empty: t.empty,
          cash: t.cash,
          credit: t.credit,
          statusPending: t.statusPending,
          statusPaid: t.statusPaid,
          statusOverdue: t.statusOverdue,
          statusCancelled: t.statusCancelled,
        }}
      />
    </div>
  );
}