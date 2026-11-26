"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";

import {
  PurchasesHeader,
  PurchasesStats,
  PurchasesFilters,
  PurchasesTable,
  usePurchases,
} from "@/src/modules/purchases";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useI18n } from "@/src/shared/i18n";

export default function PurchasesPage() {
  const router = useRouter();

  const { translations } = useI18n();
  const t = translations.purchases;

  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState(false);

  const {
    purchases,
    totalPurchases,
    cashPurchases,
    creditPurchases,
    filters,
    isLoading,
    error,
    setFilters,
    resetFilters,
    refresh,
  } = usePurchases(storeId);

  useEffect(() => {
    let mounted = true;

    async function loadStore() {
      try {
        const store = await getCurrentUserStore();

        if (mounted) {
          setStoreId(store.id);
        }
      } catch (error) {
        console.error("Error loading store:", error);

        if (mounted) {
          setStoreError(true);
        }
      } finally {
        if (mounted) {
          setStoreLoading(false);
        }
      }
    }

    void loadStore();

    return () => {
      mounted = false;
    };
  }, []);

  if (storeLoading || (storeId && isLoading)) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <LoaderCircle className="size-8 animate-spin text-primary" />
        <p className="text-sm text-muted">{t.loading}</p>
      </div>
    );
  }

  if (storeError) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
        <AlertCircle className="size-9 text-danger" />

        <p className="font-semibold text-ink">
          {t.storeLoadError}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-dark"
        >
          <RefreshCw className="size-4" />
          {t.retry}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <PurchasesHeader
        onAddPurchase={() => router.push("/purchases/new")}
      />

      <PurchasesStats
        totalPurchases={totalPurchases}
        cashPurchases={cashPurchases}
        creditPurchases={creditPurchases}
      />

      <PurchasesFilters
        filters={filters}
        onFiltersChange={setFilters}
        onReset={resetFilters}
      />

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{t.errors.PURCHASES_LOAD_FAILED}</span>

          <button
            type="button"
            onClick={refresh}
            className="font-semibold hover:underline"
          >
            {t.retry}
          </button>
        </div>
      )}

      <section className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary-dark">
              <ShoppingBag className="size-5" />
            </div>

            <div>
              <h2 className="font-semibold text-ink">
                {t.registerTitle}
              </h2>

              <p className="text-xs text-muted">
                {purchases.length} {t.purchasesFound}
              </p>
            </div>
          </div>
        </div>

        <PurchasesTable
          purchases={purchases}
          loading={isLoading}
        />
      </section>
    </div>
  );
}