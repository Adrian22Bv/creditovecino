"use client";

import {
  DashboardHeader,
  DashboardStats,
  RecentOperations,
} from "@/src/modules/dashboard";
import { useDashboard } from "@/src/modules/dashboard/hooks/useDashboard";
import { useI18n } from "@/src/shared/i18n";

export default function AdminDashboardPage() {
  const { translations, language } = useI18n();
  const t = translations.dashboard;

  const { data, isLoading, error } = useDashboard();

  return (
    <div>
      <DashboardHeader
        title={t.title}
        subtitle={t.subtitle}
      />

      {error && (
        <p className="mb-4 rounded-lg border border-danger/30 bg-surface p-4 text-sm text-danger">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="py-8 text-center text-muted">
          Cargando información...
        </p>
      ) : (
        <>
          <DashboardStats
            translations={t}
            stats={
              data?.stats ?? {
                activeStores: 0,
                customers: 0,
                credits: 0,
                pending: 0,
              }
            }
          />

          <RecentOperations
            language={language}
            translations={t}
            operations={data?.recentOperations ?? []}
          />
        </>
      )}
    </div>
  );
}
