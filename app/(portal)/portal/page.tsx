"use client";

import { useEffect, useState } from "react";
import {
  ShoppingBag,
  Wallet,
  CreditCard,
  AlertTriangle,
  Clock,
  CheckCircle2,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { getCurrentPortalCustomer } from "@/src/modules/customer-portal/services/customerPortalService";
import { getCustomerDashboardData } from "@/src/modules/customer-portal/services/customerDashboardService";

import type {
  CustomerDashboardData,
} from "@/src/modules/customer-portal/types/customerDashboard.types";

const formatMoney = (
  amount: number,
  currency: "PEN" | "USD",
  locale: string
) =>
  new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);

const formatDate = (date: string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

export default function CustomerPortalPage() {
  const { translations, language } = useI18n();
  const t = translations.customerPortal;

  const locale =
    language === "pt"
      ? "pt-BR"
      : language === "en"
        ? "en-US"
        : "es-PE";

  const statusConfig = {
    pending: {
      label: t.status.pending,
      className: "bg-amber-100 text-amber-700",
    },
    paid: {
      label: t.status.paid,
      className: "bg-green-100 text-green-700",
    },
    overdue: {
      label: t.status.overdue,
      className: "bg-red-100 text-red-700",
    },
    cancelled: {
      label: t.status.cancelled,
      className: "bg-gray-100 text-gray-600",
    },
  };

  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [currency, setCurrency] = useState<"PEN" | "USD">("PEN");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        const customer = await getCurrentPortalCustomer();

        const dashboard = await getCustomerDashboardData(customer.id);

        if (!isMounted) return;

        setCustomerName(customer.full_name);
        setCurrency(customer.currency);
        setData(dashboard);
      } catch (err) {
        console.error("Error loading customer dashboard:", err);

        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="grid min-h-[60vh] place-items-center">
        <p className="text-sm text-muted">
          {t.loading}
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-xl border border-line bg-surface p-8 text-center">
        <AlertTriangle className="mx-auto mb-3 size-8 text-danger" />

        <p className="font-medium text-ink">
          {error ? t.loadError : t.noInformation}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white"
        >
          {t.retry}
        </button>
      </div>
    );
  }

  const { stats, recentPurchases } = data;

  const statCards = [
    {
      title: t.totalPurchases,
      value: stats.totalPurchases.toString(),
      description: t.purchaseBreakdown
        .replace("{cash}", stats.cashPurchases.toString())
        .replace("{credit}", stats.creditPurchases.toString()),
      icon: ShoppingBag,
    },
    {
      title: t.outstandingDebt,
      value: formatMoney(stats.totalOutstanding, currency, locale),
      description: t.pendingCapital,
      icon: Wallet,
    },
    {
      title: t.paidCapital,
      value: formatMoney(stats.totalPaid, currency, locale),
      description: t.creditPayments,
      icon: CreditCard,
    },
    {
      title: t.overduePurchases,
      value: stats.overduePurchases.toString(),
      description: t.requiresAttention,
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <section>
        <p className="text-sm font-medium text-primary">
          {t.portalLabel}
        </p>

        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {t.greeting} {customerName}!
        </h1>

        <p className="mt-2 text-sm text-muted">
          {t.subtitle}
        </p>
      </section>

      {/* Main balance */}
      <section className="rounded-2xl bg-primary p-6 text-white shadow-sm sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-white/75">
              {t.outstandingDebt}
            </p>

            <p className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
              {formatMoney(stats.totalOutstanding, currency, locale)}
            </p>

            <p className="mt-2 text-sm text-white/75">
              {t.creditPendingCapital}
            </p>
          </div>

          <div className="rounded-xl bg-white/15 p-3">
            <Wallet className="size-7" />
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-6 border-t border-white/20 pt-5">
          <div>
            <p className="text-xs text-white/70">
              {t.totalFinanced}
            </p>

            <p className="mt-1 font-semibold">
              {formatMoney(stats.totalFinanced, currency, locale)}
            </p>
          </div>

          <div>
            <p className="text-xs text-white/70">
              {t.paidCapital}
            </p>

            <p className="mt-1 font-semibold">
              {formatMoney(stats.totalPaid, currency, locale)}
            </p>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-ink">
          {t.accountSummary}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-line bg-surface p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted">
                    {card.title}
                  </p>

                  <div className="rounded-lg bg-canvas p-2 text-primary-dark">
                    <Icon className="size-5" />
                  </div>
                </div>

                <p className="mt-4 text-2xl font-bold tracking-tight text-ink">
                  {card.value}
                </p>

                <p className="mt-2 text-xs text-muted">
                  {card.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent purchases */}
      <section className="overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
        <div className="flex items-center justify-between border-b border-line p-5">
          <div>
            <h2 className="font-semibold text-ink">
              {t.recentPurchases}
            </h2>

            <p className="mt-1 text-xs text-muted">
              {t.recentPurchasesDescription}
            </p>
          </div>

          <ShoppingBag className="size-5 text-muted" />
        </div>

        {recentPurchases.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <ShoppingBag className="mx-auto mb-3 size-8 text-muted" />

            <p className="font-medium text-ink">
              {t.noPurchases}
            </p>

            <p className="mt-1 text-sm text-muted">
              {t.noPurchasesDescription}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-line">
            {recentPurchases.map((purchase) => {
              const status = statusConfig[purchase.status];

              return (
                <div
                  key={purchase.id}
                  className="flex flex-wrap items-center justify-between gap-4 p-5 transition-colors hover:bg-field/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-canvas p-3 text-primary-dark">
                      {purchase.modality === "credit" ? (
                        <CreditCard className="size-5" />
                      ) : (
                        <ShoppingBag className="size-5" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {purchase.modality === "credit"
                          ? t.creditPurchase
                          : t.cashPurchase}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        {formatDate(purchase.purchase_date, locale)}
                      </p>

                      {purchase.expected_payment_date && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
                          <Clock className="size-3" />
                          {t.paymentDate}{" "}
                          {formatDate(purchase.expected_payment_date, locale)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="font-semibold text-ink">
                      {formatMoney(purchase.total, currency, locale)}
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-line px-5 py-4">
          <p className="text-xs text-muted">
            {t.purchaseInformation}
          </p>

          <span className="flex items-center gap-1 text-xs font-medium text-primary-dark">
            <CheckCircle2 className="size-4" />
            {t.updatedData}
          </span>
        </div>
      </section>
    </div>
  );
}
