"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ReceiptText,
  Wallet,
  CalendarDays,
  RefreshCw,
  CreditCard,
  Banknote,
  CircleDollarSign,
} from "lucide-react";

import { useI18n } from "@/src/shared/i18n";
import { getCurrentPortalCustomer } from "@/src/modules/customer-portal/services/customerPortalService";
import {
  getCustomerPayments,
  type CustomerPayment,
} from "@/src/modules/customer-portal/services/customerPaymentsService";

function formatMoney(amount: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

function formatDate(date: string, locale: string) {
  return new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default function CustomerPaymentsPage() {
  const { translations, language } = useI18n();
  const t = translations.customerPayments;

  const locale =
    language === "pt"
      ? "pt-BR"
      : language === "en"
        ? "en-US"
        : "es-PE";

  const [payments, setPayments] = useState<CustomerPayment[]>([]);
  const [currency, setCurrency] = useState("PEN");
  const [totalPaid, setTotalPaid] = useState(0);
  const [totalCapital, setTotalCapital] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalLateFees, setTotalLateFees] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const customer = await getCurrentPortalCustomer();
      setCurrency(customer.currency);

      const result = await getCustomerPayments(customer.id);

      setPayments(result.payments);
      setTotalPaid(result.totalPaid);
      setTotalCapital(result.totalCapital);
      setTotalInterest(result.totalInterest);
      setTotalLateFees(result.totalLateFees);
    } catch (err) {
      console.error("Error al cargar pagos:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const paymentMethodLabels: Record<string, string> = {
    cash: t.paymentMethods.cash,
    transfer: t.paymentMethods.transfer,
    yape: "Yape",
    plin: "Plin",
    card: t.paymentMethods.card,
  };

  const summaryItems = [
    {
      label: t.totalPaid,
      value: totalPaid,
      icon: Wallet,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: t.amortizedCapital,
      value: totalCapital,
      icon: Banknote,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      label: t.paidInterest,
      value: totalInterest,
      icon: CircleDollarSign,
      color: "text-violet-600",
      bg: "bg-violet-50",
    },
    {
      label: t.paidLateFees,
      value: totalLateFees,
      icon: CreditCard,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-7">
      {/* Encabezado */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-500">
            {t.portalLabel}
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            {t.title}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {t.subtitle}
          </p>
        </div>

        <button
          onClick={() => void loadPayments()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          {t.refresh}
        </button>
      </div>

      {/* Resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">
                  {item.label}
                </p>

                <div className={`rounded-lg p-2 ${item.bg}`}>
                  <Icon size={19} className={item.color} />
                </div>
              </div>

              <p className="mt-3 text-xl font-bold text-slate-900">
                {loading
                  ? "—"
                  : formatMoney(item.value, currency, locale)}
              </p>
            </div>
          );
        })}
      </div>

      {/* Historial */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-5 py-4">
          <h2 className="font-semibold text-slate-900">
            {t.paymentHistory}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {t.historyDescription}
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-16 text-slate-400">
            <RefreshCw size={25} className="animate-spin" />
            <p className="text-sm">{t.loading}</p>
          </div>
        ) : error ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-red-600">
              {t.loadError}
            </p>

            <button
              onClick={() => void loadPayments()}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
            >
              {t.retry}
            </button>
          </div>
        ) : payments.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <div className="rounded-full bg-blue-50 p-4">
              <ReceiptText size={28} className="text-blue-500" />
            </div>

            <h3 className="font-semibold text-slate-800">
              {t.noPayments}
            </h3>

            <p className="max-w-sm text-sm text-slate-500">
              {t.noPaymentsDescription}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="px-5 py-5 transition hover:bg-slate-50"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-emerald-50 p-3">
                      <ReceiptText
                        size={21}
                        className="text-emerald-600"
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        {t.registeredPayment}
                      </h3>

                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                        <CalendarDays size={13} />
                        {formatDate(payment.actual_payment_date, locale)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {t.method}:{" "}
                        {paymentMethodLabels[payment.payment_method] ??
                          payment.payment_method}
                      </p>

                      {payment.reference && (
                        <p className="mt-1 text-xs text-slate-400">
                          {t.reference}: {payment.reference}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-lg font-bold text-emerald-600">
                      {formatMoney(payment.amount, currency, locale)}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      {payment.allocations.length} {t.allocations}
                    </p>
                  </div>
                </div>

                {payment.allocations.length > 0 && (
                  <div className="mt-4 rounded-lg bg-slate-50 p-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      {t.paymentDistribution}
                    </p>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-slate-500">
                          {t.capital}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatMoney(
                            payment.allocations.reduce(
                              (sum, a) => sum + a.capital_amount,
                              0
                            ),
                            currency,
                            locale
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          {t.interest}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatMoney(
                            payment.allocations.reduce(
                              (sum, a) => sum + a.interest_amount,
                              0
                            ),
                            currency,
                            locale
                          )}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">
                          {t.lateFee}
                        </p>

                        <p className="mt-1 text-sm font-semibold text-slate-800">
                          {formatMoney(
                            payment.allocations.reduce(
                              (sum, a) => sum + a.late_fee_amount,
                              0
                            ),
                            currency,
                            locale
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                      {payment.allocations.map((allocation, index) => (
                        <div
                          key={`${allocation.purchase_id}-${index}`}
                          className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"
                        >
                          <span>
                            {t.purchase}{" "}
                            {allocation.purchase_id.slice(0, 8).toUpperCase()}
                            {allocation.installment_number !== null &&
                              ` · ${t.installment} ${allocation.installment_number}`}
                          </span>

                          <span className="font-medium text-slate-700">
                            {formatMoney(allocation.amount, currency, locale)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
