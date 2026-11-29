
"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  Wallet,
} from "lucide-react";

import {
  PaymentListsHeader,
  PaymentListsTable,
  usePaymentLists,
} from "@/src/modules/payment-lists";

import { getCurrentUserStore } from "@/src/modules/stores/services/storeContextService";
import { useI18n } from "@/src/shared/i18n";

export default function PaymentsPage() {
  const { translations } = useI18n();
  const t = translations.paymentLists;

  const [storeId, setStoreId] = useState("");
  const [storeLoading, setStoreLoading] = useState(true);
  const [storeError, setStoreError] = useState(false);

  const {
    paymentLists,
    totalLists,
    totalCapital,
    totalInterest,
    totalLateFee,
    totalAmount,
    isLoading,
    error,
    refresh,
  } = usePaymentLists(storeId);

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

  const locale =
    translations === undefined
      ? "es-PE"
      : "es-PE";

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "PEN",
    }).format(amount);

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
      <PaymentListsHeader />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm text-muted">{t.totalLists}</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {totalLists}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm text-muted">{t.capital}</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {formatCurrency(totalCapital)}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm text-muted">{t.interest}</p>
          <p className="mt-2 text-2xl font-bold text-ink">
            {formatCurrency(totalInterest)}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm text-muted">{t.lateFee}</p>
          <p className="mt-2 text-2xl font-bold text-emerald-600">
            {formatCurrency(totalLateFee)}
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-sm text-muted">{t.total}</p>
          <p className="mt-2 text-2xl font-bold text-primary">
            {formatCurrency(totalAmount)}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{t.loadError}</span>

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
              <Wallet className="size-5" />
            </div>

            <div>
              <h2 className="font-semibold text-ink">
                {t.title}
              </h2>

              <p className="text-xs text-muted">
                {paymentLists.length} {t.listsFound}
              </p>
            </div>
          </div>
        </div>

        <PaymentListsTable
          paymentLists={paymentLists}
          loading={isLoading}
        />
      </section>
    </div>
  );
}
